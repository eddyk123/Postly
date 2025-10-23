from django.test import TestCase
from django.core.exceptions import ValidationError
from core.models import CustomUser, Task, Bid
from django.db import IntegrityError


class BidModelTests(TestCase):

    def setUp(self):
        self.poster = CustomUser.objects.create_user(username='poster', email='poster@test.com',
            password='password')
        self.freelancer = CustomUser.objects.create_user(username='freelancer', email=
            'freelancer@test.com', password='password')
        self.task = Task.objects.create(poster=self.poster, title='Test Task', description='Test Description', budget=100)

    def test_create_bid(self):
        bid = Bid.objects.create(task=self.task, freelancer=self.freelancer, price=50, comment='I can do it')
        self.assertEqual(Bid.objects.count(), 1)
        self.assertEqual(bid.task, self.task)
        self.assertEqual(bid.freelancer, self.freelancer)
        self.assertEqual(bid.price, 50)

    def test_bid_price_must_be_positive(self):
        with self.assertRaises(ValidationError):
            bid = Bid(task=self.task, freelancer=self.freelancer, price=-10, comment='Negative price')
            bid.clean()

    def test_poster_cannot_bid_on_own_task(self):
        with self.assertRaises(ValidationError):
            bid = Bid(task=self.task, freelancer=self.poster, price=50, comment='I am the poster')
            bid.clean()

    def test_unique_together_constraint(self):
        Bid.objects.create(task=self.task, freelancer=self.freelancer, price=50, comment='First bid')
        with self.assertRaises(IntegrityError):
            Bid.objects.create(task=self.task, freelancer=self.freelancer, price=60, comment='Second bid')