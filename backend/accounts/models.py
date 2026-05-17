from django.contrib.auth.models import AbstractUser
from django.db import models
class User(AbstractUser):
    # Enforce unique email at database level (username is already unique on AbstractUser)
    email = models.EmailField('email address', unique=True, blank=True)

    google_id = models.CharField(
        max_length=255,
        unique=True,
        null=True,
        blank=True,
        help_text='Google account subject id for OAuth sign-in',
    )
    class Role(models.TextChoices):
        CUSTOMER = 'customer', 'Customer'
        TECHNICIAN = 'technician', 'Technician'
        MANAGER = 'manager', 'Manager'
        ADMIN = 'admin', 'Admin'

    role = models.CharField(max_length=20, choices=Role.choices, default=Role.CUSTOMER)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, null=True)

    # 2FA
    totp_secret = models.CharField(max_length=64, blank=True)
    is_2fa_enabled = models.BooleanField(default=False)

    # Technician specific
    skills = models.JSONField(default=list, blank=True)  # e.g. ['phone', 'laptop']
    is_available = models.BooleanField(default=True)
    location = models.CharField(max_length=255, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.username} ({self.role})"

    @property
    def is_customer(self):
        return self.role == self.Role.CUSTOMER

    @property
    def is_technician(self):
        return self.role == self.Role.TECHNICIAN

    @property
    def is_manager(self):
        return self.role == self.Role.MANAGER

    @property
    def is_admin(self):
        return self.role == self.Role.ADMIN

    @property
    def is_staff_member(self):
        return self.role in [self.Role.TECHNICIAN, self.Role.MANAGER, self.Role.ADMIN]
