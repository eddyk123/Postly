# Postly

## Overview
This project is a web application serving as an online marketplace for users to outsource everyday tasks.
- All users can browse and search open tasks.
- Users can login/sign up to: manage their profile, post tasks, manage their tasks, bid or accept bids, view ongoing contracts, and review other users after task completion.
- Admins can view site analytics and manage users and tasks.

## Running

### Create a virtual environment:
```shell
python3 -m venv venv

source venv/bin/activate  # macOS/Linux
# OR
venv\Scripts\activate     # Windows
```

### Install dependencies:
```shell
pip install -r requirements.txt

cd frontend

npm install  # Install Node.js at https://nodejs.org/en/download
```

### To Run:
```shell
# Run backend
cd backend/backend

python3 manage.py runserver

# Run frontend (on another window)
cd frontend

npm run dev
```

## Testing

### Test Coverage:
```shell
cd backend/backend

coverage run manage.py test

coverage html
```
Open `backend/htmlcov/index.html` in your browser.  

For Chrome: Right-click, copy path, and paste into the browser.  
For Safari: Right-click, reveal in finder, and double-click the file.

### To access Django's admin page:
Run the backend. Go to http://127.0.0.1:8000/admin in your browser.  
Email: `admin@gmail.com`. 
Password: `test`

## Known Issues
- The button to mark an assigned task as completed by the poster does not work.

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
Headers: `Authorization: Bearer <access_token>`  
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
Headers: `Authorization: Bearer <access_token>`  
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
Headers: `Authorization: Bearer <access_token>`  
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
Headers: `Authorization: Bearer <access_token>`  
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
Headers: `Authorization: Bearer <access_token>`  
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
Headers: `Authorization: Bearer <access_token>`  
Request: Multipart form-data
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
Headers: `Authorization: Bearer <access_token>`  
Response (204 No Content)

---

### 4. Tags

#### List Tags
GET `/tags/`  
Response (200 OK):
```json
[
  {"id": 1, "name": "Plumbing"},
  {"id": 2, "name": "Electrical"}
]
```

---

### 5. Bids

#### Create Bid
POST `/tasks/<task_pk>/bids/`  
Headers: `Authorization: Bearer <access_token>`  
Request Body:
```json
{
  "price": 120.0,
  "comment": "I can complete this task in 2 days."
}
```
Response (201 Created):
```json
{
  "id": 1,
  "task": 1,
  "freelancer": {
    "id": 2,
    "username": "freelancer_user",
    "first_name": "Jane",
    "last_name": "Doe",
    "profile_photo": "https://example.com/media/freelancer.jpg"
  },
  "price": 120.0,
  "comment": "I can complete this task in 2 days.",
  "created_at": "2025-10-26T10:00:00Z"
}
```

---

### 6. Contracts

#### List Contracts
GET `/contracts/`  
Headers: `Authorization: Bearer <access_token>`  
Response (200 OK):
```json
[
  {"id": 1, "task": 1, "accepted_bid": 1, "status": "active"}
]
```

---

#### Create Modification Request
POST `/contracts/<contract_pk>/requests/`  
Headers: `Authorization: Bearer <access_token>`  
Request Body:
```json
{
  "description": "Request to extend the delivery date by 2 days"
}
```
Response (201 Created):
```json
{
  "id": 1,
  "contract": 1,
  "description": "Request to extend the delivery date by 2 days",
  "status": "pending",
  "requested_by": {
    "id": 2,
    "username": "freelancer_user"
  }
}
```

---

### 7. Address Verification

#### Verify Address
POST `/verify-address/`  
Request Body:
```json
{
  "address": "1600 Amphitheatre Parkway, Mountain View, CA"
}
```
Response (200 OK):
```json
{
  "latitude": 37.4221,
  "longitude": -122.0841,
  "formatted_address": "1600 Amphitheatre Pkwy, Mountain View, CA 94043, USA"
}
```
