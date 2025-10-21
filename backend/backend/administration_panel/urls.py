from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AdminSummaryView, AdminReviewViewSet, AdminUserViewSet, AdminTaskViewSet

router = DefaultRouter()
router.register('reviews', AdminReviewViewSet, basename='admin-reviews')
router.register('users', AdminUserViewSet, basename='admin-users')
router.register('tasks', AdminTaskViewSet, basename='admin-tasks')

urlpatterns = [
    path('summary/', AdminSummaryView.as_view(), name='admin-summary'),
    path('', include(router.urls)),
]
