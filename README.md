## About

This project is a web application serving as an online marketplace for users to outsource everyday tasks.

## Running

This project is implemented using:

```shell
python3 --version # 3.11.8
django-admin --version # 5.1
```

Create a virtual environment:

```shell
python3 -m venv venv

source venv/bin/activate  # macOS/Linux
# OR
venv\Scripts\activate     # Windows
```

To run:

```shell
# Run backend
pip install -r requirements.txt

cd backend/backend

python3 manage.py runserver

# Run frontend (on another window)
cd frontend

npm install  # Install Node.js at https://nodejs.org/en/download

npm run dev
```