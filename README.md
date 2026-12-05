# CampusConnect – Student Hub

CampusConnect is a responsive MERN-stack student portal that brings campus events, lost & found posts, and study resources into one place.

## Features
- Dashboard with live counts for events, lost & found posts, and study resources
- Create, view, edit, and delete campus events
- Create, view, edit, and delete lost & found posts
- Add, view, edit, and delete study resources
- Search and category/status filtering
- Responsive layout for mobile, tablet, and desktop
- Express REST API, MongoDB persistence with Mongoose, request validation, and centralized error handling
- Demo mode: frontend shows helpful setup/API messages; backend requires a MongoDB connection for persistent data

## Tech stack
- Frontend: React, Vite, plain CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose

## Project structure
```text
campusconnect-student-hub/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/db.js
│   ├── middleware/errorHandler.js
│   ├── models/Item.js
│   ├── routes/items.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Requirements
- Node.js 18 or newer
- MongoDB local installation or a MongoDB Atlas database

## 1. Configure the backend
Open a terminal in `backend` and install dependencies:
```bash
npm install
```
Copy `.env.example` to `.env` and set your MongoDB connection string:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campusconnect
CLIENT_ORIGIN=http://localhost:5173
```
For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Keep `.env` private; never upload it to GitHub.

Start the API:
```bash
npm run dev
```
The API runs at `http://localhost:5000`. Test `http://localhost:5000/api/health`.

## 2. Start the frontend
Open a second terminal in `frontend`:
```bash
npm install
npm run dev
```
Visit the local URL printed by Vite (normally `http://localhost:5173`).

If your backend is hosted at a different address, create `frontend/.env`:
```env
VITE_API_URL=https://your-backend-domain.com/api
```
Do not include a trailing slash after `/api`.

## REST API
All routes are prefixed with `/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API and database status |
| GET | `/items?type=event` | List events |
| GET | `/items?type=lost` | List lost & found posts |
| GET | `/items?type=resource` | List study resources |
| GET | `/items/:id` | Get one post |
| POST | `/items` | Create a post |
| PUT | `/items/:id` | Update a post |
| DELETE | `/items/:id` | Delete a post |
| GET | `/dashboard` | Dashboard counts and recent posts |

### Example request body
```json
{
  "type": "event",
  "title": "Tech Talk: Building with AI",
  "description": "A student-led session about practical AI projects.",
  "category": "Technology",
  "date": "2026-12-15",
  "location": "Seminar Hall",
  "contact": "student@example.com"
}
```

For `lost`, use `status` (`Lost` or `Found`) and optionally `date`. For `resource`, use `url` and optionally `subject`. All posts require a title, description, and category.

## Deploying
- **MongoDB:** create a free MongoDB Atlas cluster and add its connection string to the backend hosting provider's environment variables.
- **Backend:** deploy the `backend` folder to Render, Railway, or another Node.js host. Set `MONGODB_URI`, `CLIENT_ORIGIN`, and `PORT` as required by the host.
- **Frontend:** deploy the `frontend` folder to Vercel or Netlify. Set `VITE_API_URL` to the deployed backend URL plus `/api`.
- Update CORS `CLIENT_ORIGIN` to your deployed frontend URL.

## GitHub submission
Recommended repository name: `campusconnect-student-hub`

Upload the contents of this project folder to a **public** GitHub repository. Do not upload `.env`, `node_modules`, or build folders. Add screenshots of your running application to the `screenshots/` folder before final submission.

## Notes
This is a ready-to-run starter implementation. Add your own screenshots and verify the application locally with your MongoDB connection before submitting. Never publish database passwords, API keys, or private credentials.
