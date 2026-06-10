# AI Ticket Management System

This is a simple full-stack ticket management system. It uses FastAPI for the backend and React (Vite) for the frontend. I also integrated the Gemini API to automatically categorize and set the priority of incoming support tickets.

## Features
- User registration and login (JWT authentication)
- Role-based access (User vs Admin)
- Users can create and view their tickets
- Admins can view all tickets, reply to them, and close them
- Auto-summarization and categorization using Gemini AI

## Tech Stack
- **Backend:** Python, FastAPI, SQLAlchemy, PostgreSQL
- **Frontend:** React, Vite, Tailwind CSS, Axios

## How to run locally

1. **Database:**
   Make sure you have PostgreSQL running and create a database named `aiticket_db`.

2. **Backend:**
   Create a `.env` file in the `backend` folder with your credentials:
   ```
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aiticket_db
   SECRET_KEY=your_secret_key
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   GEMINI_API_KEY=your_gemini_api_key
   ```
   Install requirements and run:
   ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

3. **Frontend:**
   Install node modules and start Vite:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## API Testing
You can view the interactive API docs at `http://localhost:8000/docs` once the backend is running.
