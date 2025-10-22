from django.test import TestCase
from core.models import CustomUser, Task, Bid
from rest_framework.test import APIClient
from django.urls import reverse
from rest_framework import status


class BidViewTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.poster = CustomUser.objects.create_user(username='poster', email='poster@test.com',
            password='password')
        self.freelancer1 = CustomUser.objects.create_user(username='freelancer1', email=
            'freelancer1@test.com', password='password')
        self.freelancer2 = CustomUser.objects.create_user(username='freelancer2', email=
            'freelancer2@test.com', password='password')

        self.open_task = Task.objects.create(poster=self.poster, title='Open Task', description='Open for bidding', budget=100, status='OPEN')
        self.assigned_task = Task.objects.create(poster=self.poster, title='Assigned Task',
            description='Not open', budget=100, status='ASSIGNED')

        self.bid = Bid.objects.create(task=self.open_task, freelancer=self.freelancer1, price=80,
            comment='My bid')

    def test_create_bid_authenticated(self):
        self.client.force_authenticate(user=self.freelancer2)
        url = reverse('bid-create', kwargs={'task_pk': self.open_task.pk})
        data = {'price': 70, 'comment': 'A new bid', 'task': self.open_task.pk}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Bid.objects.count(), 2)

    def test_create_bid_unauthenticated(self):
        url = reverse('bid-create', kwargs={'task_pk': self.open_task.pk})
        data = {'price': 70, 'comment': 'A new bid'}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_poster_cannot_bid(self):
        self.client.force_authenticate(user=self.poster)
        url = reverse('bid-create', kwargs={'task_pk': self.open_task.pk})
        data = {'price': 70, 'comment': 'My own task'}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_bid_on_non_open_task(self):
        self.client.force_authenticate(user=self.freelancer1)
        url = reverse('bid-create', kwargs={'task_pk': self.assigned_task.pk})
        data = {'price': 70, 'comment': 'A bid on assigned task'}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_duplicate_bid(self):
        self.client.force_authenticate(user=self.freelancer1)
        url = reverse('bid-create', kwargs={'task_pk': self.open_task.pk})
        data = {'price': 75, 'comment': 'Another bid'}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_retrieve_bid_detail(self):
        self.client.force_authenticate(user=self.freelancer1)
        url = reverse('bid-detail', kwargs={'pk': self.bid.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['price'], f'{self.bid.price:.2f}')

    def test_update_bid_owner(self):
        self.client.force_authenticate(user=self.freelancer1)
        url = reverse('bid-detail', kwargs={'pk': self.bid.pk})
        data = {'price': 90}
        response = self.client.patch(url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.bid.refresh_from_db()
        self.assertEqual(self.bid.price, 90)

    def test_update_bid_not_owner(self):
        self.client.force_authenticate(user=self.freelancer2)
        url = reverse('bid-detail', kwargs={'pk': self.bid.pk})
        data = {'price': 90}
        response = self.client.patch(url, data)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_delete_bid_owner(self):
        self.client.force_authenticate(user=self.freelancer1)
        url = reverse('bid-detail', kwargs={'pk': self.bid.pk})
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Bid.objects.count(), 0)

    def test_delete_bid_not_owner(self):
        self.client.force_authenticate(user=self.freelancer2)
        url = reverse('bid-detail', kwargs={'pk': self.bid.pk})
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)