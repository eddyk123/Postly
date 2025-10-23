from django.test import TestCase
from core.models import CustomUser, Task, Bid, ServiceContract, ModificationRequest


class ModificationRequestModelTests(TestCase):
    def setUp(self):
        self.poster = CustomUser.objects.create_user(username='poster', email='poster@test.com',
            password='password')
        self.freelancer = CustomUser.objects.create_user(username='freelancer', email=
            'freelancer@test.com', password='password')
        self.task = Task.objects.create(poster=self.poster, title='Test Task', budget=100)
        self.bid = Bid.objects.create(task=self.task, freelancer=self.freelancer, price=80)
        self.contract = ServiceContract.objects.create(
            task=self.task,
            accepted_bid=self.bid,
            poster=self.poster,
            freelancer=self.freelancer,
            agreed_price=self.bid.price
        )

    def test_create_modification_request(self):
        mod_request = ModificationRequest.objects.create(
            contract=self.contract,
            requested_by=self.freelancer,
            request_type='MODIFICATION',
            proposed_price=120.00
        )
        self.assertEqual(ModificationRequest.objects.count(), 1)
        self.assertEqual(mod_request.contract, self.contract)
        self.assertEqual(mod_request.requested_by, self.freelancer)