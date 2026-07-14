# Online Complaint Registration and Management System (MERN Stack)

A full-stack MERN application for registering, tracking, and resolving complaints,
with role-based access for Users, Agents, and Admins.

## Tech Stack
- **MongoDB** + Mongoose (data layer)
- **Express.js** (REST API)
- **React.js** (frontend, Bootstrap styled)
- **Node.js** (runtime)
- JWT authentication, bcrypt password hashing, express-validator, nodemailer

## Project Structure
```
complaint-management-system/
├── backend/
│   ├── config/db.js
│   ├── models/          # User, Complaint, Agent, Feedback
│   ├── middleware/      # auth (JWT + role-based), errorHandler
│   ├── controllers/     # auth, complaint, agent, admin, feedback
│   ├── routes/           
│   ├── utils/sendEmail.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/index.html
    └── src/
        ├── api/axios.js
        ├── context/      # AuthContext, ComplaintContext
        ├── components/   # Navbar, PrivateRoute, ComplaintForm, ComplaintList
        ├── pages/        # Home, Login, Register, Dashboard, ComplaintDetails,
        │                 # AgentDashboard, AdminDashboard, Feedback
        ├── styles/App.css
        ├── App.js
        └── index.js
```

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local install or MongoDB Atlas)
- npm

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# edit .env with your MongoDB URI, JWT secret, and email credentials
npm run dev   # starts on http://localhost:5000 (uses nodemon)
# or: npm start
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# edit .env if your backend runs on a different URL
npm start     # starts on http://localhost:3000
```

### 3. Create the First Admin User
There's no public "admin" registration — by design, all public signups become `USER`
accounts, and agent accounts are created only by an admin. To bootstrap your first admin:

1. Register a normal account via the UI (or POST `/api/auth/register`).
2. In MongoDB (Compass, `mongosh`, or Atlas), manually update that user's `role` field to `"ADMIN"`:
   ```js
   db.users.updateOne({ email: "you@example.com" }, { $set: { role: "ADMIN" } })
   ```
3. Log out and log back in — you'll now see the Admin Dashboard.
4. From the Admin Dashboard → Agents tab, create Agent accounts (with a category
   specialization used for intelligent routing).

## Core Features Implemented

- **Auth**: JWT-based registration/login, bcrypt password hashing, protected routes.
- **Role-Based Access Control**: USER / AGENT / ADMIN, enforced via Express middleware
  (`protect` + `authorize(...)`) and React route guards (`PrivateRoute`).
- **Complaint Lifecycle**: create → auto-assigned (intelligent routing by category +
  agent workload) → in progress → resolved → closed (after feedback), with a manual
  reassignment option for admins.
- **Real-Time-ish Chat**: per-complaint message thread between user and agent
  (polls every 8s for new messages).
- **Notifications**: email notifications on registration, complaint creation, agent
  assignment, and status changes (via Nodemailer; logs to console if SMTP isn't configured).
- **Feedback & Ratings**: users rate resolved complaints; agent average rating is
  recalculated automatically.
- **Admin Analytics Dashboard**: total users/agents/complaints, status & category
  breakdowns, average resolution time, average rating, and top agents by resolved count.
- **Security**: Helmet, CORS, express-validator input validation, centralized error
  handling middleware, MongoDB indexes on `status`, `email`, `role`, `category`.

## API Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register a new user |
| POST | /api/auth/login | Public | Login, get JWT |
| GET | /api/auth/me | Private | Get current profile |
| PUT | /api/auth/me | Private | Update profile |
| GET/POST | /api/complaints | Private | List / create complaints |
| GET/DELETE | /api/complaints/:id | Private | View / delete a complaint |
| PUT | /api/complaints/:id/status | Agent/Admin | Update status/resolution |
| POST | /api/complaints/:id/messages | Private | Send chat message |
| GET | /api/agents/dashboard | Agent | Agent's assigned complaints + stats |
| PUT | /api/agents/availability | Agent | Toggle availability for routing |
| GET | /api/agents | Admin | List all agents |
| POST | /api/admin/agents | Admin | Create an agent account |
| PUT | /api/admin/complaints/:id/assign | Admin | Manually (re)assign a complaint |
| GET | /api/admin/users | Admin | List all users |
| PUT | /api/admin/users/:id/status | Admin | Activate/deactivate a user |
| GET | /api/admin/analytics | Admin | Dashboard analytics |
| POST | /api/feedback | User | Submit feedback for a resolved complaint |
| GET | /api/feedback/agent/:agentId | Admin/Agent | Feedback for an agent |

## Testing
Import the endpoints above into Postman (or any REST client) to test CRUD flows,
role-based access (try calling admin/agent routes with a USER token to confirm
you get a 403), and status transitions. Fill in a `.env` for both backend and
frontend before running.

## Notes
- This is a complete, runnable starting point intended to match the assignment's
  brief end-to-end. Feel free to extend it (file upload storage e.g. via
  Multer/S3 for attachments, WebSockets/Socket.IO for true real-time chat instead
  of polling, unit/integration tests, etc.) depending on your grading rubric.
