# TaskFlow

A single-user MERN stack task manager built with MongoDB, Mongoose, Express, Node.js, React, and Vite.

## Features

- Create, view, edit, and delete tasks
- Change task status (`todo`, `in-progress`, `done`)
- Filter tasks by status and priority (`low`, `medium`, `high`)
- Optional due dates and automatic `createdAt` / `updatedAt` timestamps
- Server-side and client-side validation with structured error handling
- Responsive UI

## Project Structure

```text
taskflow/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # API client helpers
│   │   ├── components/     # UI components
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js + Express + Mongoose backend
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routes
│   │   └── server.js       # App entry point
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas connection string)

## Setup Instructions

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set your MongoDB connection string:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskflow
```

Start the backend server:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will run at `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd client
npm install
cp .env.example .env
```

`client/.env` (optional if using the Vite dev proxy):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Open the URL shown by Vite (typically `http://localhost:5173`).

## API Endpoints

Base URL: `/api`

| Method | Endpoint | Description | Query / Body |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Health check | — |
| `GET` | `/api/tasks` | List tasks | Optional query params: `status`, `priority` |
| `GET` | `/api/tasks/:id` | Get a single task | — |
| `POST` | `/api/tasks` | Create a task | JSON body (`title` required) |
| `PATCH` | `/api/tasks/:id` | Update a task | Partial JSON body |
| `PUT` | `/api/tasks/:id` | Replace/update a task | JSON body |
| `DELETE` | `/api/tasks/:id` | Delete a task | — |

### Task Schema

- `title` (String, required, max 100 characters)
- `description` (String, optional, max 500 characters)
- `status` (String, enum: `todo` | `in-progress` | `done`, default: `todo`)
- `priority` (String, enum: `low` | `medium` | `high`, default: `medium`)
- `dueDate` (Date, optional)
- `createdAt` (Date, auto-generated)
- `updatedAt` (Date, auto-generated)
