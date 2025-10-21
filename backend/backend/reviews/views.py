from rest_framework import viewsets, permissions
from rest_framework.exceptions import ValidationError
from .models import Review
from .serializers import ReviewSerializer

class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all().order_by("-created_at")
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        reviewer = self.request.user
        reviewee = serializer.validated_data["reviewee"]
        rating = serializer.validated_data["rating"]

        if reviewer == reviewee:
            raise ValidationError("Can't write an evaluation for oneself")
        if not (1 <= rating <= 5):
            raise ValidationError("Rating must be between 1 and 5")

        serializer.save(reviewer=reviewer)

    def get_queryset(self):
        qs = super().get_queryset()
        user_id = self.request.query_params.get("user")
        username = self.request.query_params.get("username")
        sort = self.request.query_params.get("sort")
        if user_id:
            qs = qs.filter(reviewee_id=user_id)
        if username:
            qs = qs.filter(reviewee__username__iexact=username)
        if sort == "rating":
            qs = qs.order_by("-rating", "-created_at")
        return qs
