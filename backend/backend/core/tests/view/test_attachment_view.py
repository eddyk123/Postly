import tempfile
import shutil
from django.test import override_settings
from rest_framework.test import APITestCase
from django.core.files.uploadedfile import SimpleUploadedFile
from core.models import Task, Attachment, CustomUser

class AttachmentUploadAPIViewTests(APITestCase):
    def setUp(self):
        self.temp_media = tempfile.mkdtemp()
        self.override_settings = override_settings(MEDIA_ROOT=self.temp_media)
        self.override_settings.enable()

        self.user = CustomUser.objects.create_user(
            email="test@example.com",
            username="testuser",
            password="password123"
        )
        self.client.force_authenticate(user=self.user)

        self.task = Task.objects.create(
            poster=self.user,
            title="Test Task",
            description="Task description",
            budget=100.00
        )

        self.url = "/api/attachments/upload/"  

    def tearDown(self):
        shutil.rmtree(self.temp_media, ignore_errors=True)
        self.override_settings.disable()

    def test_upload_file(self):
        file_data = SimpleUploadedFile(
            "file.txt", b"file_content", content_type="text/plain"
        )
        data = {"file": file_data, "task": self.task.id}

        response = self.client.post(self.url, data, format="multipart")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Attachment.objects.count(), 1)

        attachment = Attachment.objects.first()
        self.assertTrue(attachment.file.name.endswith("file.txt"))
