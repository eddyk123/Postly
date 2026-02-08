# Postly

## Overview
This project is a web application serving as an online marketplace for users to outsource everyday tasks.

- All users can browse and search open tasks.
- Users can login/sign up to: manage their profile, post tasks, manage their tasks, bid or accept bids, view ongoing contracts, and review other users after task completion.
- Admins can view site analytics and manage users and tasks.

---

## Running

### 1. Create a `.env` file

Copy the example file:

```bash
cp .env.example .env   # macOS/Linux
# OR
copy .env.example .env # Windows
```

Open `.env` and replace the secret key.

### 2. Generate a Django secret key

Run:

```bash
python - <<EOF
from django.core.management.utils import get_random_secret_key
print(get_random_secret_key())
EOF
```

Copy the generated key into `.env`:

```
DJANGO_SECRET_KEY="paste_your_generated_key_here"
```



---

### 3. Create a virtual environment

```bash
python3 -m venv venv

source venv/bin/activate  # macOS/Linux
# OR
venv\Scripts\activate     # Windows
```

---

### 4. Install dependencies

```bash
pip install -r requirements.txt

cd frontend
npm install
```

👉 Install Node.js if needed: https://nodejs.org/en/download

---

### 5. Run the application

```bash
# Run backend
cd backend/backend
python3 manage.py runserver
```

Open another terminal:

```bash
# Run frontend
cd frontend
npm run dev
```

---

## Testing

### Test Coverage

```bash
cd backend/backend
coverage run manage.py test
coverage html
```

Open:

```
backend/htmlcov/index.html
```

in your browser.

---

### Django Admin

Run the backend and go to:

```
http://127.0.0.1:8000/admin
```

Email: `admin@gmail.com`  
Password: `test`

---

## Known Issues

- The button to mark an assigned task as completed by the poster does not work.

---

## API Documentation

### 1. Authentication & User Management

#### Register User
POST `/register/`

Request Body:

```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password1": "securePassword123",
  "password2": "securePassword123"
}
```

Response (201 Created):

```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com"
}
```

---

#### Login User
POST `/login/`

Request Body:

```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

Response (200 OK):

```json
{
  "access": "access_token_here",
  "refresh": "refresh_token_here"
}
```

---

#### Logout User
POST `/logout/`

Request Body:

```json
{
  "refresh": "refresh_token_here"
}
```

Response (204 No Content)

---

#### Refresh Token
POST `/token/refresh/`

Request Body:

```json
{
  "refresh": "refresh_token_here"
}
```

Response (200 OK):

```json
{
  "access": "new_access_token_here"
}
```

---

#### Get User Info
GET `/user/`

Headers:

```
Authorization: Bearer <access_token>
```

Response (200 OK):

```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "phone_number": "1234567890",
  "profile_photo": "https://example.com/media/profile.jpg"
}
```

---

#### Update User
PUT `/update/`

Headers:

```
Authorization: Bearer <access_token>
```

Request Body:

```json
{
  "username": "john_updated",
  "email": "john_new@example.com",
  "phone_number": "0987654321",
  "profile_photo": null,
  "password": "NewStrongPassword123",
  "password_confirm": "NewStrongPassword123"
}
```

Response (200 OK):

```json
{
  "username": "john_updated",
  "email": "john_new@example.com",
  "phone_number": "0987654321",
  "profile_photo": null
}
```

---

#### Delete Account
DELETE `/delete-account/`

Headers:

```
Authorization: Bearer <access_token>
```

Response (204 No Content)

---

### 2. Tasks

#### List All Tasks
GET `/tasks/`

Response (200 OK):

```json
[
  {
    "id": 1,
    "title": "Fix plumbing",
    "description": "Leaky faucet in kitchen",
    "budget": 150.0,
    "location": "New York",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "status": "open",
    "due_date": "2025-11-01",
    "tags": [{"id": 1, "name": "Plumbing"}]
  }
]
```

---

#### Create Task
POST `/tasks/create/`

Headers:

```
Authorization: Bearer <access_token>
```

Request Body:

```json
{
  "title": "Fix plumbing",
  "description": "Leaky faucet in kitchen",
  "budget": 150.0,
  "location": "New York",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "due_date": "2025-11-01",
  "tag_ids": [1, 2]
}
```

Response (201 Created):

```json
{
  "id": 1,
  "title": "Fix plumbing",
  "description": "Leaky faucet in kitchen",
  "budget": 150.0,
  "location": "New York",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "status": "open",
  "due_date": "2025-11-01"
}
```

---

#### Task Detail
GET `/tasks/<id>/`

Response (200 OK):

```json
{
  "id": 1,
  "title": "Fix plumbing",
  "description": "Leaky faucet in kitchen",
  "budget": 150.0,
  "location": "New York",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "status": "open",
  "due_date": "2025-11-01"
}
```

---

#### List My Tasks
GET `/my-tasks/`

Headers:

```
Authorization: Bearer <access_token>
```

Response (200 OK):

```json
[
  {
    "id": 1,
    "title": "Fix plumbing",
    "description": "Leaky faucet in kitchen",
    "budget": 150.0,
    "status": "open"
  }
]
```

---

### 3. Attachments

#### Upload Attachment
POST `/attachments/upload/`

Headers:

```
Authorization: Bearer <access_token>
```

Multipart form-data:

```
task: 1
file: attachment.pdf
```

Response (201 Created):

```json
{
  "id": 1,
  "task": 1,
  "file": "https://example.com/media/attachment.pdf"
}
```

---

#### Delete Attachment
DELETE `/attachments/<pk>/delete/`

Response (204 No Content)

---

### 4. Tags

#### List Tags
GET `/tags/`

Response (200 OK):

```json
[
  {"id":
