from django.test import TestCase
from django.utils import timezone
from datetime import timedelta
from django.contrib.auth import get_user_model

CustomUser = get_user_model()

class CustomUserModelTests(TestCase):

    def setUp(self):
        self.user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'password123'
        }
        self.user = CustomUser.objects.create_user(**self.user_data)

    def test_user_creation(self):
        self.assertEqual(CustomUser.objects.count(), 1)
        self.assertEqual(self.user.email, self.user_data['email'])
        self.assertEqual(self.user.username, self.user_data['username'])
        self.assertTrue(self.user.check_password(self.user_data['password']))
        self.assertFalse(self.user.is_staff)
        self.assertFalse(self.user.is_superuser)

    def test_str_representation(self):
        self.assertEqual(str(self.user), self.user_data['email'])

    def test_lock_account(self):
        self.assertFalse(self.user.is_locked)
        self.assertIsNone(self.user.lockout_time)

        self.user.lock_account(minutes=10)
        self.user.refresh_from_db()

        self.assertTrue(self.user.is_locked)
        self.assertIsNotNone(self.user.lockout_time)
        self.assertTrue(self.user.lockout_time > timezone.now())
        self.assertTrue(self.user.lockout_time < timezone.now() + timedelta(minutes=11))

    def test_unlock_account(self):
        self.user.is_locked = True
        self.user.failed_login_attempts = 5
        self.user.lockout_time = timezone.now() + timedelta(minutes=15)
        self.user.save()

        self.user.unlock_account()
        self.user.refresh_from_db()

        self.assertFalse(self.user.is_locked)
        self.assertIsNone(self.user.lockout_time)
        self.assertEqual(self.user.failed_login_attempts, 0)

    def test_check_lockout_when_locked(self):
        self.user.lock_account()
        self.assertTrue(self.user.check_lockout())

    def test_check_lockout_when_unlocked(self):
        self.assertFalse(self.user.check_lockout())

    def test_check_lockout_auto_unlocks_after_time(self):
        self.user.is_locked = True
        self.user.lockout_time = timezone.now() - timedelta(minutes=1)
        self.user.save()
        
        is_still_locked = self.user.check_lockout()
        self.assertFalse(is_still_locked)

        self.user.refresh_from_db()
        self.assertFalse(self.user.is_locked)
        self.assertIsNone(self.user.lockout_time)