from django.test import TestCase
from core.models import CustomUser, Task, Tag
from rest_framework.test import APIClient
from django.urls import reverse
from rest_framework import status
import json

class TaskViewTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user1 = CustomUser.objects.create_user(username='user1', email='user1@test.com', password='password')
        self.user2 = CustomUser.objects.create_user(username='user2', email='user2@test.com', password='password')
        self.tag1 = Tag.objects.create(name='tag1')
        self.tag2 = Tag.objects.create(name='tag2')

        self.task1 = Task.objects.create(
            poster=self.user1,
            title='Task 1',
            description='Description 1',
            budget=100,
            status='OPEN'
        )
        self.task1.tags.add(self.tag1)

        self.task2 = Task.objects.create(
            poster=self.user2,
            title='Task 2',
            description='Description 2',
            budget=200,
            status='ASSIGNED'
        )
        self.task2.tags.add(self.tag2)

    def test_task_list_view(self):
        url = reverse('task-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_task_detail_view(self):
        url = reverse('task-detail', kwargs={'id': self.task1.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], self.task1.title)

    def test_task_list_create_view_get_open_tasks(self):
        self.client.force_authenticate(user=self.user1)
        url = reverse("task-create")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], self.task1.title)



    def test_task_list_create_view_create_task(self):
        self.client.force_authenticate(user=self.user2)

        url = reverse("task-create")
        data = {
            'title': 'Another New Task',
            'description': 'Another New Description',
            'budget': 250,
            'tag_ids': [self.tag1.id]
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Task.objects.count(), 3)
        new_task = Task.objects.get(title='Another New Task')
        self.assertEqual(new_task.poster, self.user2)


    def test_tag_list_view(self):
        url = reverse('tag-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
     
    def test_task_list_create_save_poster(self):
        self.client.force_authenticate(user=self.user1)
        url = reverse('task-create')
        data = {
            'title': 'Task With Poster',
            'description': 'Testing poster assignment',
            'budget': 300,
            'tag_ids': [self.tag2.id]
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        new_task = Task.objects.get(title='Task With Poster')
        self.assertEqual(new_task.poster, self.user1)