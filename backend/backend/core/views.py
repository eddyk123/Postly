from django.shortcuts import render
from rest_framework.generics import *
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import *
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView as BaseTokenRefreshView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from .models import Task, Bid , ServiceContract
from rest_framework.exceptions import ValidationError
from .permissions import IsBidOwner, IsContractParty
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import PermissionDenied, ValidationError, AuthenticationFailed
import requests
from rest_framework_simplejwt.serializers import TokenRefreshSerializer

from django.http import JsonResponse

from .throttles import LoginThrottle

def custom_404(request, exception):
    return JsonResponse({
        'error': 'Not Found',
        'message': 'The requested resource was not found.'
    }, status=404)

def custom_500(request):
    return JsonResponse({
        'error': 'Internal Server Error',
        'message': 'An unexpected error occurred. Please try again later.'
    }, status=500)

# registration logic
class UserRegistrationAPIView(GenericAPIView):
    permission_classes = (AllowAny,)
    serializer_class = UserRegistrationSerializer
    
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = RefreshToken.for_user(user)
        data = serializer.data
        
        # Create response
        response = Response(data, status=status.HTTP_201_CREATED)
        
        # Set httpOnly cookies for security
        response.set_cookie(
            'access_token',
            str(token.access_token),
            max_age=60*5,  # 1 minute (matches ACCESS_TOKEN_LIFETIME)
            httponly=True,
            samesite='Lax',
            secure=False,  # Set to True in production with HTTPS
            path='/',
            domain=None  # Let browser set domain based on request origin (works with proxy)
        )
        response.set_cookie(
            'refresh_token',
            str(token),
            max_age=60*60*24,  # 10 minutes (matches REFRESH_TOKEN_LIFETIME)
            httponly=True,
            samesite='Lax',
            secure=False,  # Set to True in production with HTTPS
            path='/',
            domain=None  # Let browser set domain based on request origin (works with proxy)
        )
        
        return response

# api dealing with login
class UserLoginAPIView(GenericAPIView):
    permission_classes = (AllowAny,)
    serializer_class = UserLoginSerializer
    #so the person cannot spam login /brute force
    throttle_classes = [LoginThrottle]

    
    def post(self, request, *args, **kwargs):
        email = request.data.get("email")
    
        # check if user exists and is locked
        try:
            user = CustomUser.objects.get(email=email)
            if user.check_lockout():
                return Response(
                    {"detail": "Account locked. Try again later."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        except CustomUser.DoesNotExist:
            user = None  # allow serializer to handle invalid login

        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
        except ValidationError:
            # convert 400 -> 401 for failed login (apparently better error code for this issue)
            raise AuthenticationFailed("Invalid email or password")

        user = serializer.validated_data

        #checks if the max failed attemps are reached
        if user.check_lockout():
            return Response(
                {"detail": f"Account locked. Try again later."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = CustomUserSerializer(user)
        token = RefreshToken.for_user(user)
        data = serializer.data
        
        # Create response
        response = Response(data, status=status.HTTP_200_OK)
        
        # Set httpOnly cookies for security
        response.set_cookie(
            'access_token',
            str(token.access_token),
            max_age=60*60*24,  # 1 minute (matches ACCESS_TOKEN_LIFETIME)
            httponly=True,
            samesite='Lax',
            secure=False,  # Set to True in production with HTTPS
            path='/',
            domain=None  # Let browser set domain based on request origin (works with proxy)
        )
        response.set_cookie(
            'refresh_token',
            str(token),
            max_age=60*60*24 ,  # 10 minutes (matches REFRESH_TOKEN_LIFETIME)
            httponly=True,
            samesite='Lax',
            secure=False,  # Set to True in production with HTTPS
            path='/',
            domain=None  # Let browser set domain based on request origin (works with proxy)
        )
        
        #reset throttle
        for throttle in self.get_throttles():
            if isinstance(throttle, LoginThrottle):
                cache_key = throttle.get_cache_key(request, self)
                if cache_key:
                    throttle.cache.delete(cache_key)

        user.failed_login_attempts = 0
        user.save(update_fields=["failed_login_attempts"])

        return response
    
class UserLogoutAPIView(GenericAPIView):
    # Allow logout without authentication to avoid 401 loops
    permission_classes = (AllowAny,)
    
    def post(self, request, *args, **kwargs):
        try:
            # Try to get refresh token from cookie first, then request body
            refresh_token = request.COOKIES.get('refresh_token') or request.data.get("refresh")
            if refresh_token:
                try:
                    token = RefreshToken(refresh_token)
                    token.blacklist()
                except Exception:
                    # Token might be invalid, but we still want to clear cookies
                    pass
            
            # Clear cookies and return response
            response = Response(status=status.HTTP_205_RESET_CONTENT)
            response.delete_cookie('access_token')
            response.delete_cookie('refresh_token')
            return response
        except Exception as e:
            # Even if blacklist fails, clear cookies
            response = Response(status=status.HTTP_205_RESET_CONTENT)
            response.delete_cookie('access_token')
            response.delete_cookie('refresh_token')
            return response

class TokenRefreshView(BaseTokenRefreshView):
    """
    Custom token refresh view that sets httpOnly cookies instead of returning JSON
    """
    def post(self, request, *args, **kwargs):
        # Get refresh token from cookie or request body
        refresh_token = request.COOKIES.get('refresh_token') or request.data.get('refresh')
        if not refresh_token:
            return Response(
                {"detail": "Refresh token not found"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Use serializer manually with refresh token
        serializer = TokenRefreshSerializer(data={'refresh': refresh_token})
        try:
            serializer.is_valid(raise_exception=True)
        except Exception as e:
            # Refresh token is invalid or expired - clear cookies
            response = Response({"detail": str(e)}, status=status.HTTP_401_UNAUTHORIZED)
            response.delete_cookie('access_token')
            response.delete_cookie('refresh_token')
            return response

        # Extract tokens
        access_token = serializer.validated_data.get('access')
        new_refresh_token = serializer.validated_data.get('refresh')

        # Prepare response
        response = Response({"message": "Tokens refreshed successfully"}, status=status.HTTP_200_OK)

        # Set cookies
        if access_token:
            response.set_cookie(
                'access_token',
                access_token,
                max_age=60*5,  # 1 minute (matches ACCESS_TOKEN_LIFETIME)
                httponly=True,
                samesite='Lax',
                secure=False,
                path='/',
                domain=None
            )

        if new_refresh_token:
            response.set_cookie(
                'refresh_token',
                new_refresh_token,
                max_age=60*60*24,  # 10 minutes (matches REFRESH_TOKEN_LIFETIME)
                httponly=True,
                samesite='Lax',
                secure=False,
                path='/',
                domain=None
            )

        return response

class UserInfoAPIView(RetrieveAPIView):
    #if not authenicated this code will not run
    permission_classes = (IsAuthenticated,)
    serializer_class = CustomUserSerializer
    
    def get_object(self):
        return self.request.user

class DeleteUserAPIView(APIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = CustomUserSerializer

    def delete(self, request, *args, **kwargs):
        user = request.user
        user.delete()
        return Response({"message": "Account deleted successfully"}, status=status.HTTP_200_OK)
    
from rest_framework.parsers import MultiPartParser, FormParser

class UserUpdateAPIView(GenericAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = UserUpdateSerializer
    parser_classes = (MultiPartParser, FormParser)

    def put(self, request, *args, **kwargs):
        serializer = self.get_serializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


# ---------------- TAGS ---------------- #
class TagListAPIView(ListAPIView):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer
    permission_classes = [AllowAny]


# # ---------------- TASKS ---------------- #
# class TaskCreateAPIView(GenericAPIView):
#     serializer_class = TaskSerializer
#     permission_classes = [IsAuthenticated]

#     def post(self, request, *args, **kwargs):
#         serializer = self.get_serializer(data=request.data)
#         serializer.is_valid(raise_exception=True)
#         task = serializer.save(poster=request.user)
#         return Response(serializer.data, status=status.HTTP_201_CREATED)


class TaskListAPIView(ListAPIView):
    serializer_class = TaskSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Task.objects.filter(status='OPEN')

        keyword = self.request.query_params.get('keyword')
        if keyword:
            queryset = queryset.filter(
                Q(title__icontains=keyword) | Q(description__icontains=keyword)
            )

        min_budget = self.request.query_params.get('minBudget')
        if min_budget:
            queryset = queryset.filter(budget__gte=min_budget)

        max_budget = self.request.query_params.get('maxBudget')
        if max_budget:
            queryset = queryset.filter(budget__lte=max_budget)

        location = self.request.query_params.get('location')
        if location:
            queryset = queryset.filter(location__icontains=location)

        sort_by = self.request.query_params.get('sortBy')
        if sort_by == 'oldest':
            queryset = queryset.order_by('created_at')
        elif sort_by == 'budget_high':
            queryset = queryset.order_by('-budget')
        elif sort_by == 'budget_low':
            queryset = queryset.order_by('budget')
        elif sort_by == 'due_date':
            queryset = queryset.order_by('due_date')
        else:
            queryset = queryset.order_by('-created_at')

        return queryset[:20]


class TaskDetailAPIView(RetrieveAPIView):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [AllowAny]
    lookup_field = "id"

class TaskOwnerDetailAPIView(RetrieveUpdateDestroyAPIView):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "id"

    def perform_update(self, serializer):
        task = self.get_object()
        if task.poster != self.request.user:
            raise PermissionDenied("You can only edit your own tasks.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.poster != self.request.user:
            raise PermissionDenied("You can only delete your own tasks.")
        instance.delete()

class TaskListCreateAPIView(ListCreateAPIView):
    # This view lists all the tasks and can also create a new task
    queryset = Task.objects.filter(status='OPEN') 
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(poster=self.request.user)

class MyTasksListView(ListAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Return only tasks posted by the logged-in user
        user = self.request.user
        return Task.objects.filter(poster=user)

# ---------------- ATTACHMENTS ---------------- #
class AttachmentUploadAPIView(GenericAPIView):
    serializer_class = AttachmentSerializer
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        attachment = serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
class AttachmentDeleteView(APIView):
    permission_classes = [IsAuthenticated]  # ensure user is logged in

    def delete(self, request, pk, format=None):
        """
        Delete a specific attachment by ID.
        Only allow deletion if the attachment belongs to a task owned by the current user.
        """
        try:
            attachment = Attachment.objects.get(pk=pk)
        except Attachment.DoesNotExist:
            return Response({"detail": "Attachment not found."}, status=status.HTTP_404_NOT_FOUND)

        # Optional: restrict deletion to the task poster
        if attachment.task.poster != request.user:
            return Response({"detail": "Not allowed to delete this attachment."}, status=status.HTTP_403_FORBIDDEN)

        attachment.delete()
        return Response({"detail": "Attachment deleted successfully."}, status=status.HTTP_204_NO_CONTENT)
    
class BidCreateAPIView(CreateAPIView):
    # view for creation a new bid on a task.
    serializer_class = BidSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        task_id = self.kwargs['task_pk']
        task = Task.objects.get(pk=task_id)

        if task.poster == self.request.user:
            raise ValidationError("You cannot bid on your own task.")

        if task.status != 'OPEN':
            raise ValidationError("This task is not open for bidding.")
        if Bid.objects.filter(task=task, freelancer=self.request.user).exists():
            raise ValidationError("You have already placed a bid on this task.")

        serializer.save(freelancer=self.request.user, task=task)

class BidDetailAPIView(RetrieveUpdateDestroyAPIView):
    # this view is mainly to retrieve, update, or delete a single bid by its ID.
    queryset = Bid.objects.all()
    serializer_class = BidSerializer
    permission_classes = [IsAuthenticated, IsBidOwner] 

    def update(self, request, *args, **kwargs):
        bid = self.get_object()
        if bid.task.status != 'OPEN':
            raise ValidationError("Bids cannot be updated once the task is no longer open.")
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        bid = self.get_object()
        if bid.task.status != 'OPEN':
            raise ValidationError("Bids cannot be withdrawn once the task is no longer open.")
        return super().destroy(request, *args, **kwargs)


class AcceptBidAPIView(CreateAPIView):
    serializer_class = ServiceContractSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        bid_id = self.kwargs.get('bid_id')
        try:
            bid = Bid.objects.get(id=bid_id)
        except Bid.DoesNotExist:
            return Response({"error": "Bid not found."}, status=status.HTTP_404_NOT_FOUND)

        task = bid.task
        if task.poster != request.user:
            return Response({"error": "You are not authorized to accept this bid."},status=status.HTTP_403_FORBIDDEN)

        if task.status != 'OPEN':
            return Response({"error": "This task is not open for bidding."}, status=status.HTTP_400_BAD_REQUEST)

        # just assume not payment stuff, would probably go here
        if hasattr(task, 'contract'):
            return Response({"error": "A bid has already been accepted for this task."},status=status.HTTP_400_BAD_REQUEST)

        contract = ServiceContract.objects.create(
            task=task,
            accepted_bid=bid,
            poster=task.poster,
            freelancer=bid.freelancer,
            agreed_price=bid.price,
            status='ACTIVE'
        )

        task.status = 'ASSIGNED'
        task.save()

        # if we are adding notifications this is where we would put it

        serializer = self.get_serializer(contract)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ContractListAPIView(ListAPIView):
    #lists all contracts for the user where they are either the poster or freelancer

    serializer_class = ServiceContractSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return ServiceContract.objects.filter(Q(poster=user) | Q(freelancer=user)).order_by('-created_at')

class ContractDetailAPIView(RetrieveAPIView):
    #gets details for one contract with the permssions restricted to only the parties of the contract
    queryset = ServiceContract.objects.all()
    serializer_class = ServiceContractSerializer
    permission_classes = [IsAuthenticated, IsContractParty]


class ModificationRequestCreateAPIView(CreateAPIView):
    #allows either poster or freelancer to request modification or cancellation

    serializer_class = ModificationRequestSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        contract = get_object_or_404(ServiceContract, pk=self.kwargs['contract_pk'])

        if not (self.request.user == contract.poster or self.request.user == contract.freelancer):
            raise PermissionDenied("You are not a party to this contract.")

        if contract.status != 'ACTIVE':
            raise ValidationError("This contract is not active and cannot be modified or cancelled.")
        if contract.modification_requests.filter(status='PENDING').exists():
            raise ValidationError("There is already a pending request for this contract.")

        serializer.save(contract=contract, requested_by=self.request.user)


class ModificationRequestUpdateAPIView(UpdateAPIView):
    #allows a memeber of contract to approbe or deny request

    queryset = ModificationRequest.objects.all()
    serializer_class = ModificationRequestSerializer
    permission_classes = [IsAuthenticated]

    def update(self, request, *args, **kwargs):
        modification_request = self.get_object()
        contract = modification_request.contract

        if request.user == modification_request.requested_by:
            raise PermissionDenied("You cannot approve or deny your own request.")
        if not (request.user == contract.poster or request.user == contract.freelancer):
            raise PermissionDenied("You are not a party to this contract.")

        new_status = request.data.get('status')

        if new_status == 'APPROVED':
            if modification_request.request_type == 'MODIFICATION':
                if modification_request.proposed_price is not None:
                    contract.agreed_price = modification_request.proposed_price
                if modification_request.proposed_due_date is not None:
                    contract.task.due_date = modification_request.proposed_due_date
                    contract.task.save()
                contract.save()

            elif modification_request.request_type == 'CANCELLATION':
                contract.task.status = 'CANCELLED'
                contract.task.save()
                contract.status = 'CANCELLED'
                contract.save()

            modification_request.status = 'APPROVED'

        elif new_status == 'DENIED':
            modification_request.status = 'DENIED'
        else:
            raise ValidationError("Invalid status provided.")

        modification_request.save()

        updated_contract_serializer = ServiceContractSerializer(contract)
        return Response(updated_contract_serializer.data)
    
class GeocodeAddressAPIView(APIView):
	permission_classes = [IsAuthenticated]

	def post(self, request, *args, **kwargs):
        #External API View that calls Nominatm which on success returns a 
        # standardized address and coordinates as strings
		address = request.data.get('address')
		if not address:
			return Response({'error': 'Address is required.'}, status=status.HTTP_400_BAD_REQUEST)

		headers = {'User-Agent': 'ELEC3609-Project'}
		params = {'q': address, 'format': 'json', 'limit': 1}

		try:
			response = requests.get('https://nominatim.openstreetmap.org/search', params=params,
	headers=headers)
			response.raise_for_status()
			results = response.json()

			if results:
				location = results[0]
				return Response({
					'location': location.get('display_name'),
					'latitude': location.get('lat'),
					'longitude': location.get('lon'),
				})
			else:
				return Response({'error': 'Address not found.'}, status=status.HTTP_404_NOT_FOUND)

		except requests.exceptions.RequestException as e:
			return Response({'error': f'Could not connect to geocoding service.'},
	status=status.HTTP_503_SERVICE_UNAVAILABLE)
        

class TaskCompleteAPIView(APIView):
    #complete task view
    permission_classes = [IsAuthenticated]

    def patch(self, request, id=None):
        try:
            task = Task.objects.get(id=id)
        except Task.DoesNotExist:
            return Response({'error': 'Task not found.'}, status=status.HTTP_404_NOT_FOUND)

        if task.poster != request.user:
            raise PermissionDenied("You can only complete your own tasks.")

        if task.status != 'ASSIGNED':
            return Response({'error': 'Only assigned tasks can be completed.'},
    status=status.HTTP_400_BAD_REQUEST)
        
        if hasattr(task, 'contract'):
            contract = task.contract
            contract.modification_requests.filter(status='PENDING').update(status='DENIED')
            contract.status = 'COMPLETED'
            contract.save()
            
        task.status = 'COMPLETED'
        task.save()
        serializer = TaskSerializer(task)
        return Response(serializer.data, status=status.HTTP_200_OK)