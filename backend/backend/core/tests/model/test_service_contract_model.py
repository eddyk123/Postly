from django.test import TestCase
from core.models import CustomUser, Task, Bid, ServiceContract

class ServiceContractModelTests(TestCase):
    def setUp(self):
        self.poster = CustomUser.objects.create_user(username='poster', email='poster@test.com',
            password='password')
        self.freelancer = CustomUser.objects.create_user(username='freelancer', email=
            'freelancer@test.com', password='password')
        self.task = Task.objects.create(poster=self.poster, title='Test Task', budget=100)
        self.bid = Bid.objects.create(task=self.task, freelancer=self.freelancer, price=80)

    def test_create_service_contract(self):
        contract = ServiceContract.objects.create(
            task=self.task,
            accepted_bid=self.bid,
            poster=self.poster,
            freelancer=self.freelancer,
            agreed_price=self.bid.price
        )
        self.assertEqual(ServiceContract.objects.count(), 1)
        self.assertEqual(contract.task, self.task)
        self.assertEqual(contract.freelancer, self.freelancer)