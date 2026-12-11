# SkillOrbit

SkillOrbit is a student skill-discovery, peer-learning, and collaboration platform built with a separated React 19 / Vite frontend and Express 5 / MongoDB backend.

## Features Implemented

- **Multi-Page Public Architecture (`/`, `/about`, `/explore`, `/how-it-works`, `/community`, `/contact`)**:
  - Dedicated routes with consistent navigation, responsive mobile drawer, and structured footer.
  - **Explore Skills**: Real search, category chips, activity filters, sorting, and interactive skill detail modal showing student mentors.
  - **Community Directory**: Searchable student profiles with custom 3D and illustrated SVG fallback avatars (`StudentAvatar`), semester filters, and live Skill DNA tags.
  - **Contact & Feedback**: Validated inquiry form backed by MongoDB (`ContactMessage`).
- **Authentication & Security (`/login`, `/register`)**:
  - JWT bearer authentication, `bcrypt` password hashing (cost 12), Zod request validation, Helmet headers, CORS, and rate-limited auth/contact endpoints.
- **Authenticated Student Workspace (`/dashboard`, `/my-skills`, `/connections`, `/profile`)**:
  - **Dashboard**: Real metrics for teaching skills, learning goals, active connections, profile readiness, and reciprocal peer match scoring.
  - **Skill DNA**: Full CRUD for skills the student can teach or wants to learn (catalog or custom skills, proficiency levels, project notes).
  - **Connections & Exchanges**: Send, accept, decline, and withdraw requests; accepted requests create private, participant-scoped exchange workspaces.
  - **Private Messaging**: Exchange participants can use the REST messaging API to send messages, share HTTPS resources or meeting links, retrieve paginated history, and mark incoming messages as read.
  - **Online Sessions**: Schedule, reschedule, cancel, and complete online classes using an existing HTTPS meeting link; session times are stored in UTC and exposed only to exchange participants.
  - **Learning Progress**: Keep separate teaching and learning topics per student, share progress notes within the exchange, and review remaining goals and completed sessions.
  - **In-App Notifications**: Receive exchange, message, and session updates in a private inbox, with 24-hour and 1-hour upcoming-session reminders.
  - **Profile**: Update academic details, weekly availability, bio, and custom 3D/SVG avatar presets.

## Prerequisites

- Node.js 20 or newer (Node 24 is installed in this workspace)
- A MongoDB Atlas cluster (or local MongoDB instance)

## Setup

1. In `backend`, copy `.env.example` to `.env` and set `MONGODB_URI` and a strong random `JWT_SECRET`. Set `SEED_USER_PASSWORD` to a unique local-only password only if you plan to seed demo students.
2. In `frontend`, copy `.env.example` to `.env` (`VITE_API_URL=http://localhost:5000/api/v1`).
3. Install dependencies and optionally seed sample student profiles in development. Seeding is disabled when `NODE_ENV=production`.

```powershell
cd backend
npm install
npm run seed
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`). The API health endpoint is `http://localhost:5000/health`.

## Deploying to Render and Vercel

`localhost:5000` is only for local development. Vite replaces `VITE_API_URL` **when Vercel builds the frontend**, so adding the variable requires a new Vercel deployment.

1. Deploy `backend` to Render with build command `npm ci` and start command `npm start`. Do not set `PORT`; Render supplies it automatically. Set `NODE_ENV=production`, `MONGODB_URI`, and `JWT_SECRET` in Render.
2. Deploy `frontend` to Vercel with root directory `frontend`, build command `npm run build`, and output directory `dist`.
3. In Vercel, add this production environment variable, substituting your actual Render service URL:

   ```text
   VITE_API_URL=https://your-render-service.onrender.com/api/v1
   ```

4. In Render, set `CLIENT_URL` to the exact Vercel production origin, with no trailing slash. For example:

   ```text
   CLIENT_URL=https://your-project.vercel.app
   ```

   To allow a Vercel preview as well, separate origins with a comma.
5. Redeploy Render after changing `CLIENT_URL`, then redeploy Vercel after changing `VITE_API_URL`.

Verify the backend at `https://your-render-service.onrender.com/health` before testing registration or login. The deployed frontend now deliberately refuses to use `localhost:5000` when its API URL has not been configured.

## API Overview

| Method | Path | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | No | Service health check |
| POST | `/api/v1/auth/register` | No | Student registration |
| POST | `/api/v1/auth/login` | No | Student sign-in |
| GET | `/api/v1/auth/me` | Bearer token | Current session user |
| GET / PUT | `/api/v1/users/me` | Bearer token | Get or update student profile |
| GET | `/api/v1/skills` | No | Search & filter skill catalog |
| GET | `/api/v1/skills/:slug` | No | Skill details & student mentors |
| GET / POST | `/api/v1/skills/me` | Bearer token | List or add Skill DNA entries |
| PATCH / DELETE | `/api/v1/skills/me/:id` | Bearer token | Update or remove Skill DNA entry |
| GET | `/api/v1/community/overview` | No | Live platform aggregate counts |
| GET | `/api/v1/community/students` | No | Searchable student directory |
| GET | `/api/v1/community/matches` | Bearer token | Dashboard metrics & reciprocal matches |
| GET / POST | `/api/v1/connections` | Bearer token | List or send skill exchange requests |
| PATCH / DELETE | `/api/v1/connections/:id` | Bearer token | Accept, decline, or remove connection |
| GET | `/api/v1/exchanges` | Bearer token | List participant exchange workspaces |
| GET | `/api/v1/exchanges/:id` | Bearer token | Read a participant exchange workspace |
| GET / POST | `/api/v1/exchanges/:id/messages` | Bearer token | Read paginated message history (`limit`, `cursor`) or send a private message |
| PATCH | `/api/v1/exchanges/:id/messages/read` | Bearer token | Mark incoming exchange messages as read |
| GET / POST | `/api/v1/exchanges/:id/sessions` | Bearer token | List sessions or schedule an online class |
| GET | `/api/v1/exchanges/:id/sessions/:sessionId` | Bearer token | Read a participant session, including its meeting link |
| GET | `/api/v1/exchanges/:id/sessions/:sessionId/join` | Bearer token | Get the participant-only URL for a scheduled meeting |
| PATCH | `/api/v1/exchanges/:id/sessions/:sessionId/reschedule` | Bearer token | Reschedule an upcoming class |
| PATCH | `/api/v1/exchanges/:id/sessions/:sessionId/cancel` | Bearer token | Cancel a scheduled class |
| PATCH | `/api/v1/exchanges/:id/sessions/:sessionId/complete` | Bearer token | Mark a past class as completed |
| GET | `/api/v1/exchanges/:id/progress` | Bearer token | Read shared participant progress, remaining goals, and completed sessions |
| POST | `/api/v1/exchanges/:id/progress/topics` | Bearer token | Add a personal teaching or learning topic |
| PATCH | `/api/v1/exchanges/:id/progress/topics/:topicId` | Bearer token | Edit an owned planned topic or its notes |
| PATCH | `/api/v1/exchanges/:id/progress/topics/:topicId/complete` | Bearer token | Mark an owned topic completed |
| GET | `/api/v1/notifications` | Bearer token | Read the in-app inbox and unread count; due session reminders activate on fetch |
| PATCH | `/api/v1/notifications/:id/read` | Bearer token | Mark one owned notification as read |
| PATCH | `/api/v1/notifications/read-all` | Bearer token | Mark all owned unread notifications as read |
| POST | `/api/v1/contact` | No | Submit contact / feedback inquiry |

Notifications use the authenticated REST inbox. There is no email, push, or real-time delivery integration; clients can poll the inbox to surface new events and due reminders.

## Testing & Verification

```powershell
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run build
```
