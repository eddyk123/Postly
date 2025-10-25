from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from core.models import Task
from reviews.models import Review

User = get_user_model()

class AdminPanelTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(username='testuser', email='test@test.com', password='password123')
        self.admin_user = User.objects.create_superuser(username='admin', email='admin@test.com', password='password123')
        self.review1 = Review.objects.create(reviewer=self.user, reviewee=self.admin_user, rating=5, text='Great work!', is_approved=True)
        self.review2 = Review.objects.create(reviewer=self.admin_user, reviewee=self.user, rating=1, text='Poor communication', is_approved=False)
        self.task1 = Task.objects.create(poster=self.user, title='Admin Task One', description='Desc for one', budget=100, status='OPEN')
        self.task2 = Task.objects.create(poster=self.admin_user, title='Admin Task Two', description='Desc for two', budget=200, status='OPEN')

    def test_admin_summary_view_permissions(self):
        url = reverse('admin-summary')
        self.client.force_authenticate(user=self.user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_admin_summary_view_data(self):
        url = reverse('admin-summary')
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['totals']['users'], 2)
        self.assertEqual(response.data['totals']['reviews'], 2)

    def test_admin_review_viewset_list_and_filter(self):
        url = reverse('admin-reviews-list')
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get(url, {'status': 'pending'})
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.review2.id)
        response = self.client.get(url, {'status': 'approved'})
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.review1.id)
        response = self.client.get(url, {'q': 'Great'})
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.review1.id)

    def test_admin_review_viewset_approve_action(self):
        self.assertFalse(self.review2.is_approved)
        url = reverse('admin-reviews-approve', kwargs={'pk': self.review2.id})
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.review2.refresh_from_db()
        self.assertTrue(self.review2.is_approved)

    def test_admin_user_viewset_permissions(self):
        url = reverse('admin-users-list')
        self.client.force_authenticate(user=self.user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_user_viewset_activate_deactivate(self):
        self.assertTrue(self.user.is_active)
        url_deactivate = reverse('admin-users-deactivate', kwargs={'pk': self.user.id})
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post(url_deactivate)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertFalse(self.user.is_active)
        url_activate = reverse('admin-users-activate', kwargs={'pk': self.user.id})
        response = self.client.post(url_activate)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertTrue(self.user.is_active)

    def test_admin_user_viewset_list_data(self):
        url = reverse('admin-users-list')
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        user1_data = next((item for item in response.data if item["id"] == self.user.id), None)
        self.assertIsNotNone(user1_data)
        self.assertEqual(user1_data['reviews_given'], 1)
        self.assertEqual(user1_data['reviews_received'], 1)
        response = self.client.get(url, {'q': 'testuser'})
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.user.id)

    def test_admin_task_viewset_list_and_destroy(self):
        url = reverse('admin-tasks-list')
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

        response = self.client.get(url, {'q': 'Admin'})
        self.assertEqual(len(response.data), 2)
        self.assertEqual(response.data[0]['id'], self.task2.id)

        task_id = self.task2.id
        url_delete = reverse('admin-tasks-detail', kwargs={'pk': task_id})
        response = self.client.delete(url_delete)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Task.objects.filter(id=task_id).exists())

    def test_admin_task_viewset_approve_action(self):
        url = reverse('admin-tasks-approve', kwargs={'pk': self.task1.id})
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_501_NOT_IMPLEMENTED)