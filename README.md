# IDentify – AI Face Recognition Attendance System

IDentify is a robust, modern attendance management system powered by Artificial Intelligence. It eliminates manual attendance tracking by utilizing real-time face recognition to securely and accurately log student attendance.

---

## 🌟 Key Features

- **Live AI Face Recognition:** Automatically marks attendance via webcam feed.
- **Flexible Student Registration:** Register students by capturing their photos via webcam or uploading existing images.
- **Admin Dashboard:** Comprehensive overview of attendance statistics, total students, and system activity.
- **Detailed Attendance Reports:** View, filter, and export daily and monthly attendance records.
- **Unknown Face Detection:** Logs unidentified faces detected during live attendance sessions.
- **System Settings & Audit Logs:** Provides system administrators with control and event tracking.
- **Modern UI/UX:** Fully responsive design with **Light and Dark mode** support and intuitive toast notifications for error handling.

## 🛠 Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Chart.js, Recharts, React Router
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT Auth
- **AI Model:** Python, FastAPI, DeepFace (for state-of-the-art face recognition)

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18+)
- **Python** (v3.9+)
- **MongoDB** (running locally or via Atlas)

### 1. Start the AI Model (Python)
Navigate to the `ai-model` directory, activate your virtual environment, and start the FastAPI server:
```bash
cd ai-model
# On Windows
.\venv\Scripts\activate
# On Mac/Linux
# source venv/bin/activate
uvicorn main:app --reload --port 8000
```

### 2. Start the Backend (Node.js)
Navigate to the `backend` directory, install dependencies, and start the development server:
```bash
cd backend
npm install
npm run dev
```

### 3. Start the Frontend (React)
Navigate to the `frontend` directory, install dependencies, and start the Vite development server:
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📁 Project Structure

```text
IDentify/
├── frontend/      – React app with Tailwind CSS and Vite
├── backend/       – Node.js API with Express and MongoDB
└── ai-model/      – Python FastAPI service for DeepFace recognition
```

---

## 🔐 First Run & Authentication

1. Make sure all three services (Frontend, Backend, AI Model) are running.
2. Navigate to [http://localhost:5173/login](http://localhost:5173/login).
3. First, you need an **Admin** account. Create one using a REST client (like Postman or cURL):
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
   -H "Content-Type: application/json" \
   -d '{"name": "Admin", "email": "admin@identify.com", "password": "yourpassword", "role": "Admin"}'
   ```
4. Login with these credentials on the web interface.

---

## 📡 Backend API Endpoints (Port 5000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register admin/teacher user |
| `POST` | `/api/auth/login` | Login and receive a JWT token |
| `GET`  | `/api/students` | List all registered students |
| `POST` | `/api/students/register`| Register student with face images |
| `POST` | `/api/attendance/mark` | Mark attendance from camera frame |
| `GET`  | `/api/attendance/today` | Fetch today's attendance |
| `GET`  | `/api/attendance/month` | Fetch monthly attendance data |
| `GET`  | `/api/attendance/student/:id`| Fetch a specific student's history |

## 🧠 AI Model Endpoints (Port 8000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/health` | Server health check |
| `POST` | `/train` | Extract and process face encodings from images |
| `POST` | `/recognize` | Run DeepFace to recognize faces in a camera frame |
