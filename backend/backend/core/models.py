from django.db import models
from django.contrib.auth.models import AbstractUser, PermissionsMixin
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import timedelta


class CustomUser(AbstractUser):
    username = models.CharField(max_length=150, unique=False) 
    email = models.EmailField(max_length=255, unique= True)
    phone_number = models.CharField(max_length=10, null = True)
    profile_photo = models.ImageField(upload_to='', blank=True, null=True)

    failed_login_attempts = models.IntegerField(default=0)
    is_locked = models.BooleanField(default=False)
    lockout_time = models.DateTimeField(null=True, blank=True)



    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]


    def lock_account(self, minutes=15):
        self.is_locked = True
        self.lockout_time = timezone.now() + timedelta(minutes=minutes)
        self.save(update_fields=["is_locked", "lockout_time"])

    def unlock_account(self):
        self.is_locked = False
        self.failed_login_attempts = 0
        self.lockout_time = None
        self.save(update_fields=["is_locked", "failed_login_attempts", "lockout_time"])

    def check_lockout(self):
        if self.is_locked and self.lockout_time:
            if timezone.now() >= self.lockout_time:
                self.unlock_account()
                
        return self.is_locked


    def __str__(self):
        return self.email  

class Tag(models.Model):
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name

class Task(models.Model):
    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('ASSIGNED', 'Assigned'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]

    poster = models.ForeignKey(CustomUser, related_name='tasks', on_delete=models.CASCADE)
    title = models.CharField(max_length=100)
    description = models.TextField()
    budget = models.DecimalField(max_digits=10, decimal_places=2)
    location = models.CharField(max_length=255, blank=True, null=True)
    latitude = models.DecimalField(max_digits=12, decimal_places=9, null=True, blank=True)
    longitude = models.DecimalField(max_digits=12, decimal_places=9, null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='OPEN')
    created_at = models.DateTimeField(auto_now_add=True)
    due_date = models.DateField(blank=True, null=True)
    tags = models.ManyToManyField(Tag, related_name="tasks")

    def __str__(self):
        return self.title

class Attachment(models.Model):
    task = models.ForeignKey(Task, related_name="attachments", on_delete=models.CASCADE)
    file = models.FileField(upload_to="attachments/")

    def __str__(self):
        return f"Attachment for {self.task.title}"
    
class Bid(models.Model):
    task = models.ForeignKey(Task, related_name='bids', on_delete=models.CASCADE)
    freelancer = models.ForeignKey(CustomUser, related_name='bids', on_delete=models.CASCADE)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    comment = models.TextField(max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('task', 'freelancer')
        ordering = ['-created_at']

    def __str__(self):
        return f"Bid by {self.freelancer.username} on '{self.task.title}' for ${self.price}"

    def clean(self):
        if self.price <= 0:
            raise ValidationError('Price must be a positive number.')
        if self.freelancer == self.task.poster:
            raise ValidationError('You cannot bid on your own task.')
        
class ServiceContract(models.Model):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]
    task = models.OneToOneField(Task, on_delete=models.CASCADE, related_name='contract')
    accepted_bid = models.OneToOneField(Bid, on_delete=models.CASCADE)
    poster = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='posted_contracts')
    freelancer = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='accepted_contracts')
    agreed_price = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='ACTIVE')

    def __str__(self):
        return f"Contract for '{self.task.title}' between {self.poster.username} and {self.freelancer.username}"


class ModificationRequest(models.Model):
    contract = models.ForeignKey(ServiceContract, on_delete=models.CASCADE, related_name='modification_requests')
    requested_by = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    REQUEST_TYPE_CHOICES = [
        ('MODIFICATION', 'Modification'),
        ('CANCELLATION', 'Cancellation'),
    ]
    request_type = models.CharField(max_length=20, choices=REQUEST_TYPE_CHOICES)

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('DENIED', 'Denied'),
    ]
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')

    proposed_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    proposed_due_date = models.DateField(null=True, blank=True)
    reason = models.TextField(max_length=1000, blank=True)

    def __str__(self):
        return f'{self.get_request_type_display()} request for Contract #{self.contract.id}'
