# AyurSutra – Smart Ayurveda Healthcare Platform

AyurSutra is a full-stack healthcare management platform designed to streamline interactions between patients, practitioners, and administrators in Ayurvedic healthcare systems.

The platform enables appointment scheduling, patient record management, practitioner dashboards, notifications, and secure authentication through a modern web interface.

---

## Features

### Patient Features
- Register and log in securely
- Book appointments with practitioners
- View appointment history
- Track treatment progress
- Manage personal profile

### Practitioner Features
- View assigned patients
- Manage appointments
- Access patient records
- Monitor treatment progress

### Admin Features
- Manage users
- Manage practitioners
- Monitor appointments
- System-wide dashboard

### Additional Features
- JWT-based Authentication
- Role-Based Access Control (RBAC)
- Email Notifications
- Appointment Scheduling
- Responsive User Interface

---

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- React Router
- Chart.js

### Backend
- Flask
- SQLAlchemy
- Flask-JWT-Extended
- Flask-CORS

### Database
- SQLite

---

## Project Structure

```text
AyurSutra/
│
├── backend/
│   ├── routes/
│   ├── models.py
│   ├── app.py
│   ├── extensions.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│
└── README.md
```

## Installation

### Backend Setup

```bash
cd backend

pip install -r requirements.txt

python app.py
```

Backend runs on:

```text
http://localhost:5000
```

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

---

## Screenshots

Add screenshots here:

### Home Page

![Home](screenshots/home.png)

### Patient Dashboard

![Patient Dashboard](screenshots/patient-dashboard.png)

### Practitioner Dashboard

![Practitioner Dashboard](screenshots/practitioner-dashboard.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

---

## Future Improvements

- PostgreSQL Integration
- Video Consultation Support
- AI-based Treatment Recommendations
- Cloud Deployment
- Mobile Application

---

## Team

Developed during Smart India Hackathon (SIH).
