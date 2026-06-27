# MERN Stack Task Tracker Web Application

A high-fidelity, clean, and responsive Task Tracker application built with React, Node.js, Express.js, and MongoDB. The system includes full CRUD support, responsive light and dark themes, statistics cards, and custom loading/skeleton components.

## Technical Features
- **Frontend**: React (scaffolded via Vite), React Icons, Axios, React Toastify notifications.
- **Backend**: Node.js & Express REST APIs, Mongoose validation, and custom error middleware.
- **Resiliency Fallback**: If `MONGO_URI` is not configured, the backend seamlessly launches in an in-memory mock database mode.
- **Premium UX**: Theme toggling, real-time statistics counters, task completion percentage bar, loading skeleton indicators, and search debouncing.

---

## Folder Structure
```
project/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/        # Reusable UI (Button, Modal, Input, Badge, Spinner)
│   │   ├── hooks/             # Custom useDebounce hook
│   │   ├── services/          # API layer calling backend
│   │   ├── styles/            # App-wide global CSS
│   │   ├── App.jsx            # Core dashboard logic and state
│   │   └── main.jsx           # React virtual DOM entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                     # Express Backend
│   ├── config/                # Mongoose DB connect configuration
│   ├── controllers/           # API handlers (CRUD logic & mock fallback data)
│   ├── middleware/            # centralized error and 404 middlewares
│   ├── models/                # Mongoose schema definitions
│   ├── routes/                # API router mapping
│   ├── package.json
│   └── server.js              # Server entry point
├── .env                        # Local configurations
└── README.md                   # Project documentation
```

---

## Getting Started

### 1. Install Dependencies
You need to install the dependencies in both `client/` and `server/` folders.

#### Backend setup:
```bash
cd server
npm install
```

#### Frontend setup:
```bash
cd client
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory (or edit the created template):

```env
# Server Port
PORT=5000

# MongoDB URI (leave blank to run in Mock In-Memory Database Mode)
MONGO_URI=your_mongodb_connection_string

# Node Environment
NODE_ENV=development

# Frontend API URL
VITE_API_URL=http://localhost:5000/api
```

### 3. Run the Application

#### Start the backend server:
```bash
cd server
npm run dev
```
The server will run on [http://localhost:5000](http://localhost:5000).

#### Start the frontend development server:
```bash
cd client
npm run dev
```
The frontend will run on [http://localhost:5173](http://localhost:5173).

---

## API Documentation

The REST APIs are mounted on `/api/tasks`:

| Method | Endpoint | Description | Query Parameters |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/tasks` | Retrieve all tasks | `search` (string), `filter` (status/priority), `sort` (newest/oldest/dueDate/priority/alphabetical) |
| **GET** | `/api/tasks/:id` | Retrieve a single task by ID | None |
| **POST** | `/api/tasks` | Create a new task | JSON Body: `{ title, description, priority, status, dueDate }` |
| **PUT** | `/api/tasks/:id` | Update an existing task | JSON Body: `{ title, description, priority, status, dueDate }` (partial allowed) |
| **DELETE** | `/api/tasks/:id`| Delete a task by ID | None |
