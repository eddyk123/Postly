from django.test import TestCase
from rest_framework.test import APIClient
from django.urls import reverse
from rest_framework import status
from django.contrib.auth import get_user_model

CustomUser = get_user_model()

class UserViewTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password1': 'Strongpassword123',
            'password2': 'Strongpassword123'
        }
        self.user = CustomUser.objects.create_user(
            username='existinguser',
            email='existing@example.com',
            password='password123'
        )

    def test_user_registration_success(self):
        url = reverse('register-user')
        response = self.client.post(url, self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(CustomUser.objects.count(), 2)
        self.assertIn('tokens', response.data)

    def test_user_registration_email_exists(self):
        url = reverse('register-user')
        data = self.user_data.copy()
        data['email'] = 'existing@example.com'
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_login_success_and_logout(self):
        login_url = reverse('login-user')
        login_data = {'email': self.user.email, 'password': 'password123'}
        response = self.client.post(login_url, login_data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data['tokens'])
        self.assertIn('refresh', response.data['tokens'])

        access_token = response.data['tokens']['access']
        refresh_token = response.data['tokens']['refresh']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        info_url = reverse('user-info')
        response = self.client.get(info_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], self.user.email)

        logout_url = reverse('logout-user')
        response = self.client.post(logout_url, {'refresh': refresh_token})
        self.assertEqual(response.status_code, status.HTTP_205_RESET_CONTENT)

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        response = self.client.get(info_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_user_login_wrong_password(self):
        url = reverse('login-user')
        data = {'email': self.user.email, 'password': 'wrongpassword'}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.user.refresh_from_db()
        self.assertEqual(self.user.failed_login_attempts, 1)

    def test_user_update_profile(self):
        self.client.force_authenticate(user=self.user)
        url = reverse('user-update')
        update_data = {'phone_number': '1234567890', 'username': 'newusername'}
        response = self.client.put(url, update_data)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertEqual(self.user.phone_number, '1234567890')
        self.assertEqual(self.user.username, 'newusername')

    def test_user_update_password(self):
        self.client.force_authenticate(user=self.user)
        url = reverse('user-update')
        update_data = {
            'password': 'newpassword456',
            'password_confirm': 'newpassword456'
        }
        response = self.client.put(url, update_data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('newpassword456'))

    def test_unauthenticated_user_cannot_update(self):
        url = reverse('user-update')
        update_data = {'username': 'newusername'}
        response = self.client.put(url, update_data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_delete_account(self):
        self.client.force_authenticate(user=self.user)
        url = reverse('delete-account')
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(CustomUser.objects.filter(pk=self.user.pk).exists())

    def test_unauthenticated_user_cannot_delete(self):
        url = reverse('delete-account')
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_login_locked_account_first_case(self):
        self.user.lock_account(minutes=5)

        data = {"email": self.user.email, "password": "password123"}
        response = self.client.post(reverse("login-user"), data, format="json")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("detail", response.data)
        self.assertEqual(response.data["detail"], "Account locked. Try again later.")

    def test_user_login_nonexistent_user(self):
        url = reverse('login-user')
        data = {'email': 'nonexistent@test.com', 'password': 'password123'}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_login_locked_account_second_case(self):
        MAX_FAILED_ATTEMPTS = 5
        for _ in range(MAX_FAILED_ATTEMPTS):
            self.client.post(reverse("login-user"), 
                             {"email": self.user.email, "password": "wrongpass"}, 
                             format="json")

        data = {"email": self.user.email, "password": "password123"}
        response = self.client.post(reverse("login-user"), data, format="json")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("detail", response.data)
        self.assertEqual(response.data["detail"], "Account locked. Try again later.")

    def test_logout_invalid_token_exception(self):
        self.client.force_authenticate(user=self.user)
        url = reverse('logout-user')
        data = {'refresh': 'invalidtoken'}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)