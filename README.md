# PulseChat

A realtime chat app I built to practice fullstack WebSocket integration. Nothing fancy — a single global room, JWT auth, and messages that persist in MongoDB.

The goal wasn't to clone Discord. It was to build something clean and working end to end: auth, socket events, message persistence, responsive layout.

```
proyecto Real tiem/
├── api/           — Fastify + Socket.IO + MongoDB
└── realTimeChat/  — React + Vite + Zustand + Socket.IO client
```

---

## What it does

- Users register with a username and password (no email, no OAuth)
- Messages are stored in MongoDB and load on refresh
- New messages arrive in realtime via Socket.IO without polling
- The sidebar shows who's currently connected
- A typing indicator fires while a user is composing a message
- Avatars are generated from username initials with a deterministic color
- If MongoDB Atlas is sleeping (free tier pauses after inactivity), the app shows a modal instead of a broken UI

> All data — accounts and messages — expires after 30 days via MongoDB TTL indexes. This is a demo project.

---

## Tech decisions

**Fastify over Express** — faster, has built-in schema support, and I wanted to try it. No regrets.

**Socket.IO on the same port as the REST API** — achieved by passing a `serverFactory` to Fastify so both share the same HTTP server. Avoids CORS headaches with two separate ports.

**Zustand instead of Context/Redux** — the state here is simple enough that a single store file handles everything: auth, socket connection, messages, online users. No boilerplate.

**TanStack Query for initial message load** — the socket handles new messages in realtime, but the history on page load is a regular HTTP request. Query handles caching and loading states cleanly.

**MongoDB TTL indexes** — rather than a cron job or scheduled function, both the `User` and `Message` collections have a `created_at` field with a TTL of 30 days. MongoDB handles the cleanup automatically.

---

## Running locally

You need Node 18+ and MongoDB running (local or Atlas).

```bash
# Terminal 1 — API
cd api
cp .env.example .env   # fill in JWT_SECRET and MONGO_URI
npm install
npm run dev

# Terminal 2 — Client
cd realTimeChat
cp .env.example .env
npm install
npm run dev
```

Client runs on `http://localhost:5173`, API on `http://localhost:3001`.

---

## Deployment

- Frontend → Vercel
- Backend → Render
- Database → MongoDB Atlas (free tier)

Each subdirectory has its own README with the specific deploy steps.

One thing worth noting: the Render free tier spins down after inactivity, same as Atlas. The health check endpoint (`GET /health`) returns a 503 when the DB isn't connected, and the frontend picks that up and shows a modal telling the user to contact me to wake it back up.
