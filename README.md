# 🚀 TaskCraft - Full-Stack Collaborative Project Management Tool

**TaskCraft** is a production-quality, real-time **Collaborative Project Management Tool** (Trello/Asana clone) built using the MERN Stack (MongoDB, Express.js, React.js, Node.js), Socket.IO, Tailwind CSS, and `@dnd-kit`.

---

## ✨ Features

- **🔒 Authentication & Security**: JWT-based authentication, password hashing with bcrypt, input validation, protected routes, role-based authorization.
- **📂 Workspace & Project Management**: Create, edit, and delete projects. Invite team members by registered email or search.
- **📊 SaaS Dashboard**: Metrics for total projects, total tasks, completed/pending status, upcoming deadlines, and user-assigned tasks.
- **📋 Real-Time Kanban Board**: Trello-style drag-and-drop board (`TODO` → `IN PROGRESS` → `REVIEW` → `DONE`) powered by `@dnd-kit`.
- **⚡ Socket.IO Real-Time Engine**: Instant updates across connected team members for task moves, comments, task creations, and member invites without page refresh.
- **💬 Task Comments**: Live comment threads inside task detail modals with user avatars, timestamps, and edit/delete permissions.
- **🔔 Real-Time Notification System**: Notification bell with unread count badge and automatic socket delivery.
- **🎨 Dark / Light Mode**: Sleek dark mode implementation persisted in `localStorage`.
- **📱 Fully Responsive**: Custom drawer menu on mobile, responsive Kanban board, adaptive grid layouts.

---

## 🛠️ Technology Stack

### Frontend
- **React 18** + **Vite 5**
- **React Router DOM v6**
- **Tailwind CSS** (Dark mode + custom design system)
- **@dnd-kit/core** & **@dnd-kit/sortable** (Drag and Drop)
- **Socket.IO Client**
- **Lucide React Icons**
- **Axios** (Centralized API client)

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose ORM**
- **JWT (JSON Web Tokens)** & **Bcryptjs**
- **Socket.IO Server**
- **CORS**, **dotenv**

---

## 📁 Project Structure

```text
project-management-tool/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ProjectCard.jsx
│   │   │   ├── KanbanColumn.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskModal.jsx
│   │   │   ├── TaskDetailsModal.jsx
│   │   │   ├── CommentSection.jsx
│   │   │   ├── NotificationDropdown.jsx
│   │   │   ├── UserAvatar.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── FilterDropdown.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   └── Toast.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Projects.jsx
│   │   │   ├── ProjectDetails.jsx
│   │   │   ├── KanbanBoard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── Notifications.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Settings.jsx
│   │   ├── layouts/
│   │   │   └── MainLayout.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ThemeContext.jsx
│   │   │   ├── SocketContext.jsx
│   │   │   ├── NotificationContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── projectService.js
│   │   │   ├── taskService.js
│   │   │   ├── commentService.js
│   │   │   └── notificationService.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   ├── commentController.js
│   │   └── notificationController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Task.js
│   │   ├── Comment.js
│   │   ├── Notification.js
│   │   └── Activity.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── taskRoutes.js
│   │   ├── commentRoutes.js
│   │   └── notificationRoutes.js
│   ├── socket/
│   │   └── socketHandler.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── seedData.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## ⚡ Quick Start & Installation

### 1. Prerequisites
- Node.js (v18+)
- MongoDB Atlas URI or local MongoDB instance (`mongodb://127.0.0.1:27017/project_management`)

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/project_management
JWT_SECRET=super_secret_jwt_key_project_management_tool_2026
CLIENT_URL=http://localhost:5173
```

Seed initial sample data (Users, Projects, Tasks, Comments):
```bash
npm run seed
```

Start backend development server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open your browser at `http://localhost:5173`.

---

## 🔑 Demo Login Credentials

You can use the quick login buttons on the Login page or enter:

1. **Rahul Sharma (Project Owner)**
   - Email: `rahul@example.com`
   - Password: `password123`

2. **Amit Kumar (Member)**
   - Email: `amit@example.com`
   - Password: `password123`

3. **Shreyash Nikam (Member)**
   - Email: `shreyash@example.com`
   - Password: `password123`

---

## 📡 API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Protected | Get current user details |
| `GET` | `/api/projects` | Protected | List user's projects |
| `POST` | `/api/projects` | Protected | Create new project |
| `GET` | `/api/projects/:id` | Protected | Get single project details |
| `POST` | `/api/projects/:id/members` | Protected | Add team member to project |
| `DELETE` | `/api/projects/:id/members/:userId` | Protected | Remove team member |
| `GET` | `/api/tasks/project/:projectId` | Protected | Get project tasks |
| `POST` | `/api/tasks` | Protected | Create new task |
| `PUT` | `/api/tasks/:id/status` | Protected | Update status (Drag & Drop) |
| `POST` | `/api/comments` | Protected | Add task comment |
| `GET` | `/api/comments/task/:taskId` | Protected | Get task comments |
| `GET` | `/api/notifications` | Protected | Get notifications & unread count |

---

## 🌐 Socket.IO Real-Time Events

- `joinProject(projectId)` / `leaveProject(projectId)`
- `joinUser(userId)`
- `taskCreated`
- `taskMoved`
- `taskUpdated`
- `taskDeleted`
- `commentAdded`
- `notificationCreated`

---

## 🚀 Deployment Instructions

### Deploying Backend (e.g. Render / Railway / Heroku)
1. Set Environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`).
2. Run `npm install` and `npm start`.

### Deploying Frontend (e.g. Vercel / Netlify)
1. Set `VITE_API_URL` to your live backend endpoint.
2. Build command: `npm run build`.

---

## 📄 License
ISC License
