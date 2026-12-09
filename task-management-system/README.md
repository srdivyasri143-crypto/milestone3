# Task Management System API

A beginner-friendly REST API built with **Node.js, Express.js, MongoDB and Mongoose**. It supports task CRUD, validation, filtering, searching, sorting and task statistics.

## Features

- Create, view all, view one, update and delete tasks
- Default status: `Pending`
- Default priority: `Medium`
- Status and priority validation
- Filter by status and priority
- Case-insensitive title search
- Sort by latest, oldest or due date
- Task summary counts
- Centralized error handling
- MongoDB persistence with Mongoose timestamps

## Requirements

- Node.js 18 or later
- npm
- MongoDB Community Server or a MongoDB Atlas database
- Postman (for API testing)

## Setup

1. Extract the ZIP file and open the `task-management-system` folder in VS Code.
2. Open a terminal in that folder and install dependencies:

   ```bash
   npm install
   ```

3. Create a file named `.env` in the project root. Copy the contents of `.env.example` and update the MongoDB connection string:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/task_management
   NODE_ENV=development
   ```

   For MongoDB Atlas, replace the local URI with your Atlas connection string. Keep your real `.env` private; it is excluded by `.gitignore`.

4. Start the server:

   ```bash
   npm run dev
   ```

   Or use `npm start` for normal execution.

5. Open `http://localhost:5000/`. A JSON health response confirms that the API is running.

## Task data model

| Field | Type | Rules |
|---|---|---|
| title | String | Required, 2–120 characters |
| description | String | Optional, maximum 1000 characters |
| status | String | Pending, In Progress, Completed |
| priority | String | Low, Medium, High |
| dueDate | Date | Optional |
| createdAt | Date | Automatically generated |
| updatedAt | Date | Automatically updated |

## API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Server health |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Task summary |

### Create task example

`POST /api/tasks`

```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-10"
}
```

Only `title` is required. If `status` and `priority` are omitted, they default to `Pending` and `Medium`.

### Update task example

`PATCH /api/tasks/TASK_ID`

```json
{
  "status": "In Progress",
  "priority": "High"
}
```

Send only the fields you want to change.

### Filter, search and sort

Query parameters can be combined:

- `/api/tasks?status=Pending`
- `/api/tasks?priority=High`
- `/api/tasks?search=assignment`
- `/api/tasks?sort=latest`
- `/api/tasks?sort=oldest`
- `/api/tasks?sort=dueDate`
- `/api/tasks?status=Pending&priority=High&search=node&sort=latest`

Allowed sort values: `latest`, `oldest`, `dueDate`.

### Task summary

`GET /api/tasks/stats`

Returns `total`, `pending`, `inProgress` and `completed` counts.

## Postman testing

1. Import `postman/Task-Management-System.postman_collection.json` into Postman.
2. The collection has a `baseUrl` variable set to `http://localhost:5000`.
3. Run **Health Check** first.
4. Run **Create Task** and copy the returned `_id`.
5. Set the collection variable `taskId` to that ID, then run Get, Update and Delete by ID.
6. Test filters, search, sorting, stats and invalid-input requests.

The collection includes example requests for successful operations and validation/error cases.

## Project structure

```text
task-management-system/
├── config/
│   └── db.js
├── controllers/
│   └── taskController.js
├── middleware/
│   └── errorMiddleware.js
├── models/
│   └── taskModel.js
├── postman/
│   └── Task-Management-System.postman_collection.json
├── routes/
│   └── taskRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## GitHub

```bash
git init
git add .
git commit -m "Initial task management API setup"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Make additional meaningful commits as you complete and test each feature. Never commit `.env` or database credentials.

## Deployment (Render example)

1. Push the project to GitHub.
2. Create a new **Web Service** in Render and connect the repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables in Render:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `NODE_ENV` = `production`
6. Deploy. Your API base URL will be provided by Render. Test `GET /` and the task endpoints using that URL.

In MongoDB Atlas, create a database user and allow network access for your deployment. Use secure credentials and never place them in source code.

## HTTP status codes

- `200`: Request successful
- `201`: Task created
- `400`: Invalid input or invalid ID
- `404`: Task or route not found
- `500`: Unexpected server error

## AI usage note

AI assistance was used to help draft and review the project structure, code examples, validation logic, documentation and Postman collection. The student should review, run, test and understand every file before submission, and explain the implementation during the viva.

## Important

This is a single-collection learning project. Authentication and frontend development are intentionally not included in the required scope.
