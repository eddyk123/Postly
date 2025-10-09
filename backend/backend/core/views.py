from django.shortcuts import render
from rest_framework import generics
from rest_framework.generics import GenericAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import *
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from .models import Task, Bid
from .serializers import BidSerializer
from rest_framework.exceptions import ValidationError
from .permissions import IsBidOwner

from .throttles import LoginThrottle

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
        data["tokens"] = {"refresh":str(token),
                          "access": str(token.access_token)}
        return Response(data, status= status.HTTP_201_CREATED)

# api dealing with login
class UserLoginAPIView(GenericAPIView):
    permission_classes = (AllowAny,)
    serializer_class = UserLoginSerializer
    #so the person cannot spam login /brute force
    throttle_classes = [LoginThrottle]
    
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data= request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data
        serializer = CustomUserSerializer(user)
        token = RefreshToken.for_user(user)
        data = serializer.data
        data["tokens"] = {"refresh":str(token),  
                          "access": str(token.access_token)}
        
        #reset throttle
        for throttle in self.get_throttles():
            if isinstance(throttle, LoginThrottle):
                cache_key = throttle.get_cache_key(request, self)
                if cache_key:
                    throttle.cache.delete(cache_key)
        return Response(data, status=status.HTTP_200_OK)
    
class UserLogoutAPIView(GenericAPIView):
    permission_classes = (IsAuthenticated,)
    
    def post(self, request, *args, **kwargs):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except Exception as e:
            return Response(status= status.HTTP_400_BAD_REQUEST)

class UserInfoAPIView(RetrieveAPIView):
    #if not authenicated this code will not run
    permission_classes = (IsAuthenticated,)
    serializer_class = CustomUserSerializer
    
    def get_object(self):
        return self.request.user
    
class TaskListCreateAPIView(generics.ListCreateAPIView):
    # This view lists all the tasks and can also create a new task
    queryset = Task.objects.filter(status='OPEN') 
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(poster=self.request.user)

class TaskDetailAPIView(generics.RetrieveAPIView):
    # retrieve a single task by its ID.
    # includes all associated bids
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

class BidCreateAPIView(generics.CreateAPIView):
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

class BidDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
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