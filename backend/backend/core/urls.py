from django.urls import path
from .views import *
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path("register/", UserRegistrationAPIView.as_view(), name="register-user"),
    path("login/", UserLoginAPIView.as_view(), name="login-user"),
    path("logout/", UserLogoutAPIView.as_view(), name="logout-user"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("user/", UserInfoAPIView.as_view(), name="user-info"),
    path("tasks/", TaskListAPIView.as_view(), name="task-list"),
    path("tasks/create/", TaskCreateAPIView.as_view(), name="task-create"),
    path("tasks/<int:id>/", TaskDetailAPIView.as_view(), name="task-detail"),
    path("attachments/upload/", AttachmentUploadAPIView.as_view(), name="attachment-upload"),
    path("tags/", TagListAPIView.as_view(), name="tag-list"),
]