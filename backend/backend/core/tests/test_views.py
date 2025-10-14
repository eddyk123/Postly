from django.test import TestCase
from django.urls import reverse
from rest_framework import status

class RegistrationViewTests(TestCase):
    
    def setUp(self):
        self.url = reverse('register-user')
        self.valid_data = {'username': 'test1', 'email': 'test123@gmail.com', 'password1': 'test12345@#', 'password2': 'test12345@#'
                           }
        
        self.invalid_data = {'username': 'test2', 'email': '', 'password1': 'test12345@#', 'password2': 'test12345@#'
                           }

    # test case for a successful post checking the code
    def test_successful_post(self):
        response = self.client.post(self.url, self.valid_data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_unsuccessful_post(self):
        response = self.client.post(self.url, self.invalid_data)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)