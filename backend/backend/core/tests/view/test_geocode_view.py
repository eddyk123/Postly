from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase, APIClient
from unittest.mock import patch, MagicMock
from core.models import CustomUser
from requests.exceptions import RequestException

class GeocodeAddressAPIViewTests(APITestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            username="geo_user", email="geo@example.com", password="StrongPass123!"
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)
        self.url = reverse("verify-address")

    def test_missing_address_returns_400(self):
        response = self.client.post(self.url, {})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("error", response.data)

    @patch("core.views.requests.get")
    def test_successful_geocode_returns_coordinates(self, mock_get):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = [{
            "display_name": "Sydney, Australia",
            "lat": "-33.8688",
            "lon": "151.2093"
        }]
        mock_get.return_value = mock_response

        response = self.client.post(self.url, {"address": "Sydney"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("latitude", response.data)
        self.assertEqual(response.data["location"], "Sydney, Australia")

    @patch("core.views.requests.get")
    def test_address_not_found_returns_404(self, mock_get):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = []
        mock_get.return_value = mock_response

        response = self.client.post(self.url, {"address": "abcdefg12345"})
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertIn("error", response.data)

    @patch("core.views.requests.get")
    def test_service_unavailable_returns_503(self, mock_get):
        mock_get.side_effect = RequestException("Network error")

        response = self.client.post(self.url, {"address": "Sydney"})
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertIn("error", response.data)