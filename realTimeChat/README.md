# Client — PulseChat

React frontend for PulseChat. Connects to the backend API via HTTP (Axios) and Socket.IO for realtime events.

---

## Stack

- **React 19 + Vite** — frontend framework + dev tooling
- **TypeScript** — types throughout, no `any`
- **Tailwind CSS v4** — utility classes, but mostly custom CSS via CSS variables
- **Zustand** — single store for auth, socket, and chat state
- **TanStack Query** — handles the initial message fetch (loading state, caching)
- **Socket.IO client** — realtime connection to the backend
- **Axios** — HTTP client with a JWT interceptor

---

## Structure

```
src/
├── App.tsx                  root — health check, routing between views
├── main.tsx
├── index.css                all styles live here (CSS custom properties)
│
├── types/index.ts           IUser, IMessage, IOnlineUser, etc.
│
├── lib/
│   ├── api-client.ts        Axios instance — attaches Bearer token on every request
│   └── socket-client.ts     Socket.IO singleton — connect / disconnect helpers
│
├── services/
│   └── api.service.ts       auth_service and chat_service (wrappers around api-client)
│
├── store/
│   └── generalStore.ts      Zustand store — auth slice + chat slice
│
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   └── ChatPage.tsx
│
└── components/
    ├── Avatar.tsx            initials + deterministic color from username hash
    ├── MessageBubble.tsx     own messages right-aligned, others left-aligned
    ├── MessageInput.tsx      textarea with typing indicator + auto-resize
    ├── Sidebar.tsx           online users list + logout
    └── DBDownModal.tsx       shown when /health returns 503
```

---

## How the app starts

Every time the app loads, it hits `GET /health` before rendering anything. Three possible outcomes:

- **Pending** — shows a centered spinner
- **503 or network error** — shows `DBDownModal` (Atlas is sleeping, user needs to contact me)
- **200 ok** — continues to login/chat flow normally

This avoids a broken UI where login fails with a generic error and the user has no idea why.

---

## State (Zustand store)

One store, two logical sections. No slices, no separate files — the whole thing is in `generalStore.ts`.

**Auth**
```ts
token: string | null          // from localStorage on init
user: IUser | null
is_authenticated: boolean
setAuth(token, user)          // called after login/register
clearAuth()                   // logout — clears storage + disconnects socket
```

**Chat**
```ts
messages: IMessage[]
online_users: IOnlineUser[]
typing_users: string[]        // usernames currently typing (excluding self)
socket: Socket | null
is_socket_connected: boolean
connectChatSocket(token)      // idempotent — safe to call more than once
disconnectChatSocket()
```

`connectChatSocket` is idempotent on purpose. React StrictMode mounts twice in development, which would register duplicate event listeners and cause messages to appear twice. The fix is to `socket.off(event)` before every `socket.on(event)`, and bail early if a connected socket already exists.

---

## Routing

No React Router — the app only has three views, so it's just state:

```
db_status === "checking"    → spinner
db_status === "down"        → DBDownModal
db_status === "ok"
  is_authenticated === false
    auth_view === "login"   → LoginPage
    auth_view === "register"→ RegisterPage
  is_authenticated === true → ChatPage
```

---

## Styles

Everything is in `index.css`. Tailwind is installed but barely used — the design is CSS custom properties with class names that match the component structure. No utility soup in the JSX.

Main tokens:

```css
--bg-base:      #0f1117   /* page background */
--bg-surface:   #16181f   /* sidebar, header, cards */
--bg-elevated:  #1e2028   /* inputs, message bubbles */
--brand:        #6366f1   /* indigo — buttons, focus rings, active states */
--text-primary: #e8eaf0
--text-secondary: #8b8fa8
--text-muted:   #5a5e74
--green:        #22c55e   /* online indicator */
```

---

## Environment variables

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3001
```

In production, both point to the Render backend URL. They have to match — Socket.IO and the REST API run on the same server.

---

## Dev

```bash
npm install
npm run dev
```

Requires the API to be running. See `../api/README.md`.

---

## Build

```bash
npm run build   # tsc + vite build → dist/
```

---

## Deploy on Vercel

1. Import the repo into Vercel
2. Set **Root Directory** to `realTimeChat` if deploying from the monorepo
3. Add environment variables:
   - `VITE_API_URL` → Render backend URL
   - `VITE_SOCKET_URL` → same
4. Deploy

Make sure the backend's `CLIENT_URL` env var is set to the Vercel URL, otherwise CORS will reject every request.
