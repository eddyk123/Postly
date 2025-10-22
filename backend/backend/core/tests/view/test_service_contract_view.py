from django.test import TestCase
from rest_framework.test import APIClient
from django.urls import reverse
from rest_framework import status
from core.models import CustomUser, Task, Bid, ServiceContract



class ServiceContractViewTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.poster = CustomUser.objects.create_user(username='poster', email='poster@test.com',
            password='password')
        self.freelancer = CustomUser.objects.create_user(username='freelancer', email=
            'freelancer@test.com', password='password')
        self.other_user = CustomUser.objects.create_user(username='other', email='other@test.com',
            password='password')

        self.task = Task.objects.create(poster=self.poster, title='Test Task', budget=100, status=
            'OPEN')
        self.bid = Bid.objects.create(task=self.task, freelancer=self.freelancer, price=80)

    def test_accept_bid_by_poster(self):
        self.client.force_authenticate(user=self.poster)
        url = reverse('accept-bid', kwargs={'bid_id': self.bid.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ServiceContract.objects.count(), 1)
        self.task.refresh_from_db()
        self.assertEqual(self.task.status, 'ASSIGNED')

    def test_accept_bid_not_by_poster(self):
        self.client.force_authenticate(user=self.freelancer)
        url = reverse('accept-bid', kwargs={'bid_id': self.bid.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_accept_bid_for_non_open_task(self):
        self.task.status = 'COMPLETED'
        self.task.save()
        self.client.force_authenticate(user=self.poster)
        url = reverse('accept-bid', kwargs={'bid_id': self.bid.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_accept_bid_when_contract_exists(self):
        ServiceContract.objects.create(
            task=self.task,
            accepted_bid=self.bid,
            poster=self.poster,
            freelancer=self.freelancer,
            agreed_price=self.bid.price
        )
        self.client.force_authenticate(user=self.poster)
        url = reverse('accept-bid', kwargs={'bid_id': self.bid.id})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_contract_list_view(self):
        contract = ServiceContract.objects.create(
            task=self.task,
            accepted_bid=self.bid,
            poster=self.poster,
            freelancer=self.freelancer,
            agreed_price=self.bid.price
        )
        self.client.force_authenticate(user=self.poster)
        url = reverse('contract-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

        self.client.force_authenticate(user=self.freelancer)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

        self.client.force_authenticate(user=self.other_user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)

    def test_contract_detail_view_party(self):
        contract = ServiceContract.objects.create(
            task=self.task,
            accepted_bid=self.bid,
            poster=self.poster,
            freelancer=self.freelancer,
            agreed_price=self.bid.price
        )
        self.client.force_authenticate(user=self.poster)
        url = reverse('contract-detail', kwargs={'pk': contract.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_contract_detail_view_not_party(self):
        contract = ServiceContract.objects.create(
            task=self.task,
            accepted_bid=self.bid,
            poster=self.poster,
            freelancer=self.freelancer,
            agreed_price=self.bid.price
        )
        self.client.force_authenticate(user=self.other_user)
        url = reverse('contract-detail', kwargs={'pk': contract.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

