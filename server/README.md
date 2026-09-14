# Listlify API

Express API for Listlify authentication and MongoDB-backed todos.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` and replace `JWT_SECRET` with a long random value.
3. Start the API:

```sh
npm run dev
```

The API listens on `http://localhost:5000`. The Vite client proxies `/api` requests to it during development.

## Tests

```sh
npm test
```

The suite includes unit tests and a MongoDB-backed API integration test. Run `npm run test:unit` for unit tests only or `npm run test:integration` for the API flow. MongoDB must be running for the integration test.

## Structure

- `config/` - environment validation and MongoDB connection setup
- `middleware/` - authentication, async route handling, and error handling
- `routes/` - authentication and todo HTTP endpoints
- `utils/` - JWT creation and response serializers
- `index.js` - application bootstrap and route registration

## Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/todos`
- `POST /api/todos`
- `PATCH /api/todos/:id`
- `DELETE /api/todos/:id`
- `DELETE /api/todos/completed`

Todo endpoints require an `Authorization: Bearer <token>` header. Todos are always filtered by the authenticated user.