# Virtual Event Management Platform

Backend REST API for a virtual event platform: user registration/login with JWT, role-based access (organiser / attendee), event CRUD, and event registration.

Built with **Node.js, Express 5, MongoDB (Mongoose), bcrypt, JSON Web Tokens**.

## Setup

Requirements: Node.js 18.11+ and a MongoDB instance (local or Atlas).

```bash
git clone https://github.com/aka5h-u/Virtual-Event-Management-Platform.git
cd Virtual-Event-Management-Platform
npm install
cp .env.example .env   # then fill in real values
npm run dev
```

### Environment variables

| Variable         | Description                              |
| ---------------- | ---------------------------------------- |
| `PORT`           | Port the server listens on (e.g. `3003`) |
| `JWT_SECRET_KEY` | Secret used to sign JWTs (long, random)  |
| `MONGODB_URI`    | MongoDB connection string                |

## Project structure

```
app.js                 entry point: loads env, mounts routes, connects DB, starts server
routes/                URL -> middleware -> controller wiring
controllers/           request handling (validation, DB calls, responses)
middlewares/           authentication (JWT) and role authorisation
models/                Mongoose schemas (User, Event)
utils/                 DB connection, input validators
```

## Authentication

1. `POST /register` creates a user (password hashed with bcrypt).
2. `POST /login` returns a JWT (valid for 1 hour) containing `id`, `email`, `role`.
3. Send it on protected routes:

```
Authorization: Bearer <token>
```

- Missing / invalid / expired token → `401 Unauthorized`
- Valid token but wrong role → `403 Forbidden`

## API

### Auth

| Method | Path        | Auth | Body                                |
| ------ | ----------- | ---- | ----------------------------------- |
| POST   | `/register` | –    | `name`, `email`, `password`, `role` |
| POST   | `/login`    | –    | `email`, `password`                 |

`role` is `"attendee"` or `"organiser"`. Password must be at least 8 characters.

Responses: `201` created, `400` invalid input, `409` email already registered, `401` invalid credentials (same message for unknown email and wrong password, to avoid user enumeration).

### Events

| Method | Path                   | Auth               | Description                             |
| ------ | ---------------------- | ------------------ | --------------------------------------- |
| GET    | `/events`              | any logged-in user | Upcoming events, sorted by date         |
| GET    | `/events/:id`          | any logged-in user | Single event                            |
| POST   | `/events`              | organiser          | Create event                            |
| PUT    | `/events/:id`          | organiser (owner)  | Update event (only the fields sent)     |
| DELETE | `/events/:id`          | organiser (owner)  | Delete event                            |
| POST   | `/events/:id/register` | any logged-in user | Register the current user for the event |

Event body (create / update):

```json
{
  "title": "Intro to Node.js",
  "description": "Live session",
  "scheduledAt": "2027-01-15T18:00:00Z"
}
```

All three fields are required on create. On update, send any subset; an empty body returns `400`.

Status codes:

- `400` invalid id / invalid field / nothing to update / event already happened
- `403` organiser trying to change an event they don't own
- `404` event not found
- `409` already registered for this event

### Example

```bash
# login
curl -X POST http://localhost:3003/login \
  -H "Content-Type: application/json" \
  -d '{"email":"org@example.com","password":"password123"}'

# create event
curl -X POST http://localhost:3003/events \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Intro to Node.js","description":"Live session","scheduledAt":"2027-01-15T18:00:00Z"}'
```

## Design decisions

- **Roles chosen at signup.** A user picks `attendee` or `organiser` when registering. Simple for the scope of this project; a real system would verify organisers or let users upgrade.
- **Ownership check in the controller, role check in middleware.** Middleware only knows the role from the token; whether an organiser owns a specific event requires loading the event, so that check lives in the controller.
- **PUT behaves as a partial update.** Only fields present in the body are validated and changed.
- **Participants stored as an array on the event.** Fine at this scale. For very large events a separate `registrations` collection would avoid unbounded document growth.
- **Stateless JWT.** No server-side session store, so tokens can't be revoked before they expire (1 hour). A denylist or short-lived access + refresh tokens would solve this.
