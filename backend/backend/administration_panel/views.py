from django.apps import apps
from django.contrib.auth import get_user_model
from django.db.models import Count, Avg, Q
from rest_framework import serializers, status, mixins, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from reviews.models import Review

try:
    from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken  # type: ignore
    HAS_BLACKLIST = True
except Exception:
    HAS_BLACKLIST = False

User = get_user_model()


# ---------- Dashboard Summary ----------
class AdminSummaryView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        total_users = User.objects.count()
        total_reviews = Review.objects.count()
        approved_reviews = Review.objects.filter(is_approved=True).count()
        pending_reviews = Review.objects.filter(is_approved=False).count()
        avg_rating = Review.objects.aggregate(v=Avg('rating'))['v'] or 0

        dist_qs = Review.objects.values('rating').annotate(count=Count('id')).order_by('rating')
        rating_distribution = {str(i): 0 for i in range(1, 6)}
        for row in dist_qs:
            rating_distribution[str(row['rating'])] = row['count']

        top_reviewees = (
            Review.objects
            .values('reviewee', 'reviewee__username', 'reviewee__email')
            .annotate(avg=Avg('rating'), cnt=Count('id'))
            .order_by('-cnt')[:5]
        )
        top_reviewees = [
            {
                "user_id": r['reviewee'],
                "username": r['reviewee__username'],
                "email": r['reviewee__email'],
                "avg_rating": round(r['avg'] or 0, 2),
                "count": r['cnt'],
            }
            for r in top_reviewees
        ]

        job_status = {"completed": 0, "ongoing": 0, "pending": 0}
        try:
            try:
                Job = apps.get_model('core', 'Task') 
            except LookupError:
                Job = None

            if Job is not None:
                total = Job.objects.all()
                completed_q = Q()
                ongoing_q = Q()

                if hasattr(Job, 'is_completed'):
                    completed_q |= Q(is_completed=True)
                if hasattr(Job, 'status'):
                    completed_q |= Q(status__iexact='completed') | Q(status__iexact='done') | Q(status__iexact='finished')
                    ongoing_q   |= Q(status__iexact='in_progress') | Q(status__iexact='ongoing') | Q(status__iexact='active')

                completed = total.filter(completed_q) if completed_q else Job.objects.none()
                ongoing   = total.filter(ongoing_q)   if ongoing_q   else Job.objects.none()

                job_status["completed"] = completed.count()
                job_status["ongoing"]   = ongoing.count()
                job_status["pending"]   = max(total.count() - job_status["completed"] - job_status["ongoing"], 0)
        except Exception:
            job_status = {"completed": 0, "ongoing": 0, "pending": 0}

        return Response({
            "totals": {
                "users": total_users,
                "reviews": total_reviews,
                "approved_reviews": approved_reviews,
                "pending_reviews": pending_reviews,
                "avg_rating": round(avg_rating, 2),
            },
            "rating_distribution": rating_distribution,
            "top_reviewees": top_reviewees,
            "job_status": job_status,
        })


# ---------- Reviews Management ----------
class AdminReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.CharField(source='reviewer.username', read_only=True)
    reviewee_name = serializers.CharField(source='reviewee.username', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'reviewer', 'reviewer_name', 'reviewee', 'reviewee_name',
                  'rating', 'text', 'is_approved', 'created_at']


class AdminReviewViewSet(mixins.ListModelMixin,
                         mixins.DestroyModelMixin,
                         viewsets.GenericViewSet):
    queryset = Review.objects.select_related('reviewer', 'reviewee').order_by('-created_at')
    serializer_class = AdminReviewSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        qs = super().get_queryset()
        q = self.request.query_params.get('q', '').strip()
        status_f = self.request.query_params.get('status', '').strip()  # approved / pending
        if q:
            qs = qs.filter(
                Q(reviewer__username__icontains=q) |
                Q(reviewee__username__icontains=q) |
                Q(text__icontains=q)
            )
        if status_f == 'approved':
            qs = qs.filter(is_approved=True)
        elif status_f == 'pending':
            qs = qs.filter(is_approved=False)
        return qs

    @action(methods=['post'], detail=True)
    def approve(self, request, pk=None):
        r = self.get_object()
        r.is_approved = True
        r.save(update_fields=['is_approved'])
        return Response({'status': 'approved'})

    @action(methods=['post'], detail=True)
    def reject(self, request, pk=None):
        r = self.get_object()
        r.is_approved = False
        r.save(update_fields=['is_approved'])
        return Response({'status': 'rejected'})


# ---------- Users Management ----------
class AdminUserSerializer(serializers.ModelSerializer):
    reviews_given = serializers.IntegerField(read_only=True)
    reviews_received = serializers.IntegerField(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'is_active', 'is_staff',
                  'date_joined', 'reviews_given', 'reviews_received']


class AdminUserViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = AdminUserSerializer

    def get_queryset(self):
        reviewer_rel = Review._meta.get_field('reviewer').related_query_name() 
        reviewee_rel = Review._meta.get_field('reviewee').related_query_name()  

        return (
            User.objects.all()
            .annotate(
                reviews_given=Count(reviewer_rel, distinct=True),
                reviews_received=Count(reviewee_rel, distinct=True),
            )
            .order_by('id')
        )

    def list(self, request, *args, **kwargs):
        q = request.query_params.get('q', '').strip()
        qs = self.get_queryset()
        if q:
            qs = qs.filter(Q(username__icontains=q) | Q(email__icontains=q) | Q(id__iexact=q))
        data = self.get_serializer(qs[:200], many=True).data
        return Response(data)

    @action(methods=['post'], detail=True)
    def deactivate(self, request, pk=None):
        u = User.objects.get(pk=pk)
        u.is_active = False
        u.save(update_fields=['is_active'])
        return Response({'status': 'deactivated'})

    @action(methods=['post'], detail=True)
    def activate(self, request, pk=None):
        u = User.objects.get(pk=pk)
        u.is_active = True
        u.save(update_fields=['is_active'])
        return Response({'status': 'activated'})

    @action(methods=['post'], detail=True)
    def logout(self, request, pk=None):
        if not HAS_BLACKLIST:
            return Response({'detail': 'token blacklist not enabled'}, status=501)
        user = User.objects.get(pk=pk)
        for t in OutstandingToken.objects.filter(user=user):
            BlacklistedToken.objects.get_or_create(token=t)
        return Response({'status': 'logged out (blacklisted tokens)'})


# ---------- Tasks Management ----------
class AdminTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = None  
        fields = '__all__'


class AdminTaskViewSet(mixins.ListModelMixin,
                      mixins.DestroyModelMixin,
                      viewsets.GenericViewSet):
    permission_classes = [IsAdminUser]
    serializer_class = AdminTaskSerializer

    def _task_model(self):
        return apps.get_model('core', 'Task')

    def get_queryset(self):
        Task = self._task_model()
        if not Task:
            return Task  # None
        qs = Task.objects.all().order_by('-id')
        q = self.request.query_params.get('q', '').strip()
        if q:
            try:
                qs = qs.filter(
                    Q(title__icontains=q) |
                    Q(description__icontains=q) |
                    Q(category__icontains=q)
                )
            except Exception:
                pass
        return qs

    def list(self, request, *args, **kwargs):
        Task = self._task_model()
        if not Task:
            return Response({'detail': 'Task model not implemented yet.'}, status=501)
        self.serializer_class.Meta.model = Task
        qs = self.get_queryset()
        data = AdminTaskSerializer(qs[:200], many=True).data
        return Response(data)

    @action(methods=['post'], detail=True)
    def approve(self, request, pk=None):
        Task = self._task_model()
        if not Task:
            return Response({'detail': 'Task model not implemented yet.'}, status=501)
        task = Task.objects.get(pk=pk)
        changed = False
        if hasattr(task, 'is_approved'):
            task.is_approved = True; changed = True
        if hasattr(task, 'status'):
            try:
                task.status = 'approved'; changed = True
            except Exception:
                pass
        if changed:
            task.save()
            return Response({'status': 'approved'})
        return Response({'detail': 'No approvable field on Task model.'}, status=501)
