from django.test import TestCase
from core.models import CustomUser, Task

class TaskModelTests(TestCase):
    def setUp(self):
        self.poster = CustomUser.objects.create_user(username='task_poster', email='task_poster@test.com', password='password')

    def test_task_creation_defaults(self):
        task = Task.objects.create(poster=self.poster, title='Default Status Task', description='Desc', budget=10)
        self.assertEqual(task.status, 'OPEN')

    def test_task_str_method(self):
        task = Task.objects.create(poster=self.poster, title='My Test Task', description='Desc', budget=20)
        self.assertEqual(str(task), 'My Test Task')