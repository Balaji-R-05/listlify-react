# Listlify

Listlify is a React todo application with an Express API, MongoDB persistence, and JWT authentication.

## Preview

![Listlify todo list](images/todo-list.png)
![Listlify sign up](images/auth.png)

## Project Layout

```text
client/   React 19 + Vite + Tailwind CSS frontend
server/   Express API with MongoDB and JWT authentication
compose.yml
```

## Run With Docker Compose

Prerequisites:

- Docker Desktop with Compose

Start the client, API, and MongoDB:

```sh
docker compose up
```

Open `http://localhost:5173` in a browser. Stop the services with:

```sh
docker compose down
```

MongoDB data is stored in the `mongodb_data` Docker volume. Remove it only when you want to reset the database:

```sh
docker compose down -v
```

Set a stronger JWT secret for local Compose runs when needed:

```sh
JWT_SECRET=your-long-random-secret docker compose up
```

## Run Locally Without Docker

Prerequisites:

- Node.js 22 or later
- MongoDB running locally

Start the API:

```sh
cd server
Copy-Item .env.example .env # PowerShell
npm install
npm run dev
```

Start the frontend in a second terminal:

```sh
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://localhost:5000`.

## API

Authentication endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`

Authenticated todo endpoints require an `Authorization: Bearer <token>` header:

- `GET /api/todos`
- `POST /api/todos`
- `PATCH /api/todos/:id`
- `DELETE /api/todos/:id`
- `DELETE /api/todos/completed`

Check API availability with `GET /api/health`.

## Checks

Start MongoDB with `docker compose up -d mongo` before running the server integration tests.

```sh
cd client
npm test
npm run build
npm run lint
```

```sh
cd server
npm test
```

The server test suite includes unit tests and MongoDB-backed API integration tests. Run only the unit tests with `npm run test:unit` or only the integration test with `npm run test:integration`.
