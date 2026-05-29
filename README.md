# Ironlog

Ironlog is a full-stack mobile progress tracker built as a portfolio project. The app lets users register, log in, create goals, track progress, update targets, and review recent activity from a mobile dashboard.

## Why This Project Exists

This project was built to practice the essentials of a real full-stack app:

- React Native / Expo mobile UI
- Express REST API
- MySQL relational database design
- JWT authentication
- Protected routes
- CRUD workflows
- Mobile API testing
- EAS build preparation

## Tech Stack

### Mobile App

- Expo
- React Native
- Axios
- Expo SecureStore
- EAS Build configuration

### Backend

- Node.js
- Express
- MySQL
- mysql2/promise
- bcryptjs
- jsonwebtoken
- dotenv

## Project Structure

```txt
IronlogApp/
  Ironlog-app/          Expo / React Native mobile app
  Ironlog-backend/      Express API and MySQL connection
```

## Main Features

- User registration and login
- JWT-protected API routes
- Goal creation and editing
- Category and unit suggestions
- Progress tracking
- Set current value vs set target value
- Progress history
- Dashboard summary
- Goal deletion and progress log deletion
- Android preview build setup with EAS

## API Overview

### Auth

```txt
POST /api/auth/register
POST /api/auth/login
```

### Goals

```txt
GET    /api/goals
POST   /api/goals
GET    /api/goals/:id
PUT    /api/goals/:id
DELETE /api/goals/:id
```

### Progress

```txt
POST   /api/progress
DELETE /api/progress/:id
```

### Dashboard

```txt
GET /api/dashboard
```

### Health Checks

```txt
GET /api
GET /api/test
GET /api/health/db
```

## Database

The database schema is documented in:

```txt
Ironlog-backend/migrations/001_initial_schema.sql
```

Core relationships:

- `users` has many `goals`
- `goals` has many `progress_logs`
- `users` has many `exercises`
- `users` has many `workouts`
- `workouts` has many `workout_sets`

## Local Setup

### 1. Backend

```powershell
cd Ironlog-backend
npm install
```

Create a `.env` file using:

```txt
Ironlog-backend/.env.example
```

Start MySQL, create the database, run the schema, then start the API:

```powershell
npm run dev
```

Test the backend:

```txt
http://localhost:5000/api
http://localhost:5000/api/health/db
```

### 2. Mobile App

```powershell
cd Ironlog-app
npm install
npm run start:clear
```

For phone testing, update:

```txt
Ironlog-app/src/config/apiConfig.js
```

Use your computer's Wi-Fi IPv4 address:

```js
http://YOUR_LOCAL_IP:5000/api
```

## EAS Preview Build

Install EAS CLI:

```powershell
npm install -g eas-cli
eas login
```

Build an Android preview APK:

```powershell
cd Ironlog-app
npm run build:android:preview
```

## Environment Variables

Backend:

```txt
PORT
DB_HOST
DB_PORT
DB_USER
DB_PASSWORD
DB_NAME
JWT_SECRET
```

Mobile:

```txt
EXPO_PUBLIC_API_BASE_URL
```

## Portfolio Notes

This project intentionally keeps a custom Express/MySQL backend instead of using a backend-as-a-service. The goal is to demonstrate understanding of API design, authentication, relational data, protected routes, and mobile client integration.
