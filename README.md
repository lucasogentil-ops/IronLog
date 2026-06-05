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

## Current Status

Ironlog is currently published as a GitHub portfolio project and learning app. The core full-stack flow works locally: users can register, log in, create goals, update progress, edit targets, and view dashboard data through the mobile app and Express API.

The project is not presented as a finished production app yet. The next production step is hosting the backend and database, then pointing the Expo app at that hosted API for preview and store builds.

## What This Project Demonstrates

- Building a React Native mobile app with Expo
- Creating an Express REST API
- Connecting an API to a MySQL database
- Using JWT authentication and protected routes
- Separating local secrets from public repo files
- Preparing mobile builds with EAS
- Documenting setup steps for another developer

## Planned Improvements

- Host the backend and database using a production-ready provider
- Update production builds to use the hosted API URL
- Add more validation and user-friendly error messages
- Improve goal input controls, including date and category pickers
- Add broader automated tests for API routes and app logic
- Polish mobile UI spacing and phone-specific layouts
- Prepare store assets such as screenshots and privacy policy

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

For phone testing, create a local `.env` file:

```txt
Ironlog-app/.env
```

Use your computer's Wi-Fi IPv4 address inside that file:

```txt
EXPO_PUBLIC_API_BASE_URL=http://YOUR_LOCAL_IP:5000/api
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
