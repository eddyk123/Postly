from django.db import models
from django.contrib.auth.models import AbstractUser, PermissionsMixin
from django.core.exceptions import ValidationError

class CustomUser(AbstractUser):
    username = models.CharField(max_length=150, unique=False) 
    email = models.EmailField(max_length=255, unique= True)
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email  


class Task(models.Model):
    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('ASSIGNED', 'Assigned'),
        ('COMPLETED', 'Completed'),
    ]

    poster = models.ForeignKey(CustomUser, related_name='tasks', on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField()
    budget = models.DecimalField(max_digits=10, decimal_places=2)
    location = models.CharField(max_length=255)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='OPEN')
    created_at = models.DateTimeField(auto_now_add=True)
    due_date = models.DateField()

    def __str__(self):
        return f"'{self.title}' by {self.poster.username}"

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