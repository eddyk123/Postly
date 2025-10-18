from django.db import models
from django.contrib.auth.models import AbstractUser, PermissionsMixin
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
