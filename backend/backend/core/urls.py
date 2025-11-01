from django.urls import path
from .views import *
from rest_framework_simplejwt.views import TokenRefreshView


urlpatterns = [
    path("register/", UserRegistrationAPIView.as_view(), name="register-user"),
    path("login/", UserLoginAPIView.as_view(), name="login-user"),
    path("logout/", UserLogoutAPIView.as_view(), name="logout-user"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("user/", UserInfoAPIView.as_view(), name="user-info"),
    path("delete-account/", DeleteUserAPIView.as_view(), name="delete-account"),
    path('update/', UserUpdateAPIView.as_view(), name='user-update'),
    path("tasks/", TaskListAPIView.as_view(), name="task-list"),
    path("tasks/create/", TaskListCreateAPIView.as_view(), name="task-create"),
    path("tasks/<int:id>/", TaskDetailAPIView.as_view(), name="task-detail"),
    path("my-tasks/", MyTasksListView.as_view(), name="my-tasks"),
    path("my-tasks/<int:id>/", TaskOwnerDetailAPIView.as_view(), name="my-task-detail"),
    path("attachments/upload/", AttachmentUploadAPIView.as_view(), name="attachment-upload"),
    path("attachments/<int:pk>/delete/", AttachmentDeleteView.as_view(), name="attachment-delete"),
    path("tags/", TagListAPIView.as_view(), name="tag-list"),
    path("tasks/<int:task_pk>/bids/", BidCreateAPIView.as_view(), name="bid-create"),
    path('bids/<int:pk>/', BidDetailAPIView.as_view(), name='bid-detail'),
    path('bids/<int:bid_id>/accept/', AcceptBidAPIView.as_view(), name='accept-bid'),
    path('contracts/', ContractListAPIView.as_view(), name='contract-list'),
    path('contracts/<int:pk>/', ContractDetailAPIView.as_view(), name='contract-detail'),
    path('contracts/<int:contract_pk>/requests/', ModificationRequestCreateAPIView.as_view(), name='create-modification-request'),
    path('requests/<int:pk>/', ModificationRequestUpdateAPIView.as_view(), name='update-modification-request'),
    path("verify-address/", GeocodeAddressAPIView.as_view(), name="verify-address"),
    path("my-tasks/<int:id>/complete/", TaskCompleteAPIView.as_view(), name="my-task-complete"),
]