from django.shortcuts import render
from rest_framework.generics import GenericAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import *
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView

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

        serializer = self.get_serializer(data= request.data)
        serializer.is_valid(raise_exception=True)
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
        data["tokens"] = {"refresh":str(token),  
                          "access": str(token.access_token)}
        
        #reset throttle
        for throttle in self.get_throttles():
            if isinstance(throttle, LoginThrottle):
                cache_key = throttle.get_cache_key(request, self)
                if cache_key:
                    throttle.cache.delete(cache_key)

        user.failed_login_attempts = 0
        user.save(update_fields=["failed_login_attempts"])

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
