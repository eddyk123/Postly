from django.test import TestCase
from core.models import (
    CustomUser, Tag, Task, Attachment, Bid,
    ServiceContract, ModificationRequest
)
from decimal import Decimal
from datetime import date

class ModelStrMethodTests(TestCase):
    def setUp(self):
        self.user1 = CustomUser.objects.create_user(username="alice", email="alice@example.com", password="StrongPass123!")
        self.user2 = CustomUser.objects.create_user(username="bob", email="bob@example.com", password="StrongPass123!")
        self.tag = Tag.objects.create(name="Cleaning")
        self.task = Task.objects.create(
            poster=self.user1,
            title="Clean the house",
            description="Need help cleaning",
            budget=Decimal("100.00"),
            location="Sydney"
        )
        self.task.tags.add(self.tag)
        self.attachment = Attachment.objects.create(task=self.task, file="attachments/test.pdf")
        self.bid = Bid.objects.create(task=self.task, freelancer=self.user2, price=Decimal("90.00"), comment="I can do this job")
        self.contract = ServiceContract.objects.create(
            task=self.task,
            accepted_bid=self.bid,
            poster=self.user1,
            freelancer=self.user2,
            agreed_price=Decimal("90.00")
        )
        self.mod_request = ModificationRequest.objects.create(
            contract=self.contract,
            requested_by=self.user1,
            request_type="MODIFICATION",
            proposed_price=Decimal("95.00"),
            proposed_due_date=date.today(),
            reason="Need more time"
        )

    def test_custom_user_str(self):
        self.assertEqual(str(self.user1), "alice@example.com")

    def test_tag_str(self):
        self.assertEqual(str(self.tag), "Cleaning")

    def test_task_str(self):
        self.assertEqual(str(self.task), "Clean the house")

    def test_attachment_str(self):
        self.assertEqual(str(self.attachment), "Attachment for Clean the house")

    def test_bid_str(self):
        expected = f"Bid by {self.user2.username} on '{self.task.title}' for $90.00"
        self.assertEqual(str(self.bid), expected)

    def test_service_contract_str(self):
        expected = f"Contract for '{self.task.title}' between {self.user1.username} and {self.user2.username}"
        self.assertEqual(str(self.contract), expected)

    def test_modification_request_str(self):
        expected = f"Modification request for Contract #{self.contract.id}"
        self.assertEqual(str(self.mod_request), expected)
