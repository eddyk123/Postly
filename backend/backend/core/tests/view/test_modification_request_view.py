from django.test import TestCase
from rest_framework.test import APIClient
from django.urls import reverse
from rest_framework import status
from core.models import CustomUser, Task, Bid, ServiceContract, ModificationRequest
from datetime import date, timedelta



class ModificationRequestViewTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.poster = CustomUser.objects.create_user(username='poster', email='poster@test.com',
            password='password')
        self.freelancer = CustomUser.objects.create_user(username='freelancer', email=
            'freelancer@test.com', password='password')
        self.other_user = CustomUser.objects.create_user(username='other', email='other@test.com',
            password='password')

        self.task = Task.objects.create(poster=self.poster, title='Test Task', budget=100, status=
            'OPEN', due_date=date.today() + timedelta(days=10))
        self.bid = Bid.objects.create(task=self.task, freelancer=self.freelancer, price=80)
        self.contract = ServiceContract.objects.create(
            task=self.task,
            accepted_bid=self.bid,
            poster=self.poster,
            freelancer=self.freelancer,
            agreed_price=self.bid.price,
            status='ACTIVE'
        )
        self.task.status = 'ASSIGNED'
        self.task.save()


    def test_create_modification_request_by_party(self):
        self.client.force_authenticate(user=self.freelancer)
        url = reverse('create-modification-request', kwargs={'contract_pk': self.contract.pk})
        data = {
            'request_type': 'MODIFICATION',
            'proposed_price': 120.00,
            'reason': 'More work needed'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ModificationRequest.objects.count(), 1)

    def test_create_modification_request_not_by_party(self):
        self.client.force_authenticate(user=self.other_user)
        url = reverse('create-modification-request', kwargs={'contract_pk': self.contract.pk})
        data = {'request_type': 'MODIFICATION'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_approve_modification_request(self):
        mod_request = ModificationRequest.objects.create(
            contract=self.contract,
            requested_by=self.freelancer,
            request_type='MODIFICATION',
            proposed_price=150.00
        )
        self.client.force_authenticate(user=self.poster)
        url = reverse('update-modification-request', kwargs={'pk': mod_request.pk})
        data = {'status': 'APPROVED'}
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.contract.refresh_from_db()
        self.assertEqual(self.contract.agreed_price, 150.00)
        mod_request.refresh_from_db()
        self.assertEqual(mod_request.status, 'APPROVED')

    def test_approve_cancellation_request(self):
        mod_request = ModificationRequest.objects.create(
            contract=self.contract,
            requested_by=self.freelancer,
            request_type='CANCELLATION'
        )
        self.client.force_authenticate(user=self.poster)
        url = reverse('update-modification-request', kwargs={'pk': mod_request.pk})
        data = {'status': 'APPROVED'}
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.contract.refresh_from_db()
        self.task.refresh_from_db()
        self.assertEqual(self.contract.status, 'CANCELLED')
        self.assertEqual(self.task.status, 'CANCELLED')
        mod_request.refresh_from_db()
        self.assertEqual(mod_request.status, 'APPROVED')

    def test_deny_modification_request(self):
        mod_request = ModificationRequest.objects.create(
            contract=self.contract,
            requested_by=self.freelancer,
            request_type='MODIFICATION',
            proposed_price=150.00
        )
        self.client.force_authenticate(user=self.poster)
        url = reverse('update-modification-request', kwargs={'pk': mod_request.pk})
        data = {'status': 'DENIED'}
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        mod_request.refresh_from_db()
        self.assertEqual(mod_request.status, 'DENIED')

    def test_requester_cannot_approve_own_request(self):
        mod_request = ModificationRequest.objects.create(
            contract=self.contract,
            requested_by=self.freelancer,
            request_type='MODIFICATION'
        )
        self.client.force_authenticate(user=self.freelancer)
        url = reverse('update-modification-request', kwargs={'pk': mod_request.pk})
        data = {'status': 'APPROVED'}
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


