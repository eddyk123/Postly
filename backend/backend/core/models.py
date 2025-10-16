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


class Task(models.Model):
    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('ASSIGNED', 'Assigned'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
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