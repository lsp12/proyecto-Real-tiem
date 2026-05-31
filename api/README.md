# API — PulseChat

Fastify backend with Socket.IO for realtime events and Mongoose for MongoDB.

---

## Stack

- **Fastify** — web framework
- **Socket.IO** — WebSocket server
- **Mongoose** — MongoDB ODM
- **@fastify/jwt** — JWT sign/verify
- **bcryptjs** — password hashing
- **Zod** — request body validation
- **tsx + nodemon** — dev server with hot reload

---

## Structure

```
src/
├── server.ts                   entry point
├── plugins/
│   └── database.ts             connects to MongoDB, exports isDatabaseReady()
├── modules/
│   ├── auth/
│   │   ├── auth.handlers.ts    register, login, getMe
│   │   └── auth.routes.ts
│   └── chat/
│       ├── chat.handlers.ts    GET last 100 messages
│       └── chat.routes.ts
├── sockets/
│   └── socket.handler.ts       all socket events in one place
├── schemas/
│   ├── user.schema.ts          TTL 30 days
│   └── message.schema.ts       TTL 30 days
└── utils/
    ├── validation.ts           Zod schemas
    └── types.ts                shared interfaces
```

---

## Endpoints

```
POST /api/auth/register    { username, password, confirm_password }
POST /api/auth/login       { username, password }
GET  /api/auth/me          requires Authorization: Bearer <token>

GET  /api/chat/messages    requires Authorization: Bearer <token>
                           returns last 100 messages sorted by date

GET  /health               no auth — returns db status
```

The `/health` endpoint is used by the frontend to detect when Atlas is sleeping. It returns HTTP 200 when the DB is connected and 503 when it's not:

```json
// 200 — DB up
{ "status": "ok", "db_status": "connected", "timestamp": "..." }

// 503 — DB down
{ "status": "db_down", "db_status": "unavailable", "timestamp": "..." }
```

---

## Socket events

Socket.IO runs on the **same port** as the REST API. I pass a `serverFactory` to Fastify so both share the same underlying `http.Server`.

Every socket connection must include the JWT in the handshake auth:

```js
io.connect(URL, { auth: { token } })
```

The server middleware verifies it before allowing the connection.

**Client → Server**

```
chat:message   { content: string }   send a new message
chat:typing    boolean               typing started / stopped
```

**Server → All clients**

```
chat:message   IMessage              broadcast when a message is saved
user:online    IOnlineUser[]         full list of connected users (on connect/disconnect)
chat:typing    { username, is_typing }
```

---

## Environment variables

```bash
cp .env.example .env
```

```env
PORT=3001
JWT_SECRET=<long random string>
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/realtime-chat
CLIENT_URL=https://your-frontend.vercel.app
```

To generate a secure `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Dev

```bash
npm install
npm run dev    # tsx + nodemon, restarts on file change
```

---

## Deploy on Render

1. Create a **Web Service** pointing to this directory
2. Build command: `npm install`
3. Start command: `npx tsx src/server.ts`
4. Add the env vars from `.env.example` in the Render dashboard
5. Set `CLIENT_URL` to the Vercel URL of the frontend

The server won't crash if MongoDB is unavailable at startup — it logs a warning and sets an internal flag. The `/health` endpoint reflects that state so the client can react accordingly.

---

## Data expiry

Both `User` and `Message` have a `created_at` field with `expires: 60 * 60 * 24 * 30` in the Mongoose schema. MongoDB handles deletion automatically. No cron job needed.
