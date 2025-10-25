from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from reviews.models import Review

User = get_user_model()

class ReviewViewSetTests(APITestCase):

    def setUp(self):
        self.user1 = User.objects.create_user(username='user1', email='user1@test.com', password='password123')
        self.user2 = User.objects.create_user(username='user2', email='user2@test.com', password='password123')
        self.user3 = User.objects.create_user(username='user3', email='user3@test.com', password='password123')
        self.review = Review.objects.create(reviewer=self.user1, reviewee=self.user2, rating=5, text='Excellent work!')

    def test_create_review_unauthenticated(self):
        url = reverse('review-list')
        data = {'reviewee_username': self.user2.username, 'rating': 5, 'text': 'This should fail.'}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_review_authenticated(self):
        url = reverse('review-list')
        data = {'reviewee_username': self.user1.username, 'rating': 4, 'text': 'A new review.'}
        self.client.force_authenticate(user=self.user2)
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Review.objects.count(), 2)
        self.assertEqual(response.data['rating'], 4)

    def test_create_review_for_self(self):
        url = reverse('review-list')
        data = {'reviewee_username': self.user1.username, 'rating': 5, 'text': 'I am great.'}
        self.client.force_authenticate(user=self.user1)
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Can't write an evaluation for oneself", str(response.data))

    def test_list_reviews_by_username(self):

        url = reverse('review-list')
        self.client.force_authenticate(user=self.user1)
        Review.objects.create(reviewer=self.user3, reviewee=self.user2, rating=4, text='Another one.')
        Review.objects.create(reviewer=self.user2, reviewee=self.user1, rating=3, text='Okay.')
        response = self.client.get(url, {'username': 'user2'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        self.assertEqual(response.data[0]['reviewee_name'], self.user2.username)

    def test_update_review_permission(self):
        url = reverse('review-detail', kwargs={'pk': self.review.id})
        data = {'text': 'Updated text.'}
        self.client.force_authenticate(user=self.user2)
        response = self.client.patch(url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.review.refresh_from_db()
        self.assertEqual(self.review.text, 'Updated text.')
