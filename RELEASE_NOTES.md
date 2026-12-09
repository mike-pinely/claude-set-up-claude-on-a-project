# Release Notes

Version: 1.0.0

Date: 07.12.2026

## New Features

### Health check endpoint

A simple liveness check, so you can see whether the API is up and responding. It is meant for monitoring tools, load balancers and quick manual checks.

Example:

```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

### List users

Returns every user in the store as a JSON array. Use it to browse all users at once.

Example:

```bash
curl http://localhost:3000/users
# [{"id":1,"name":"Ada Lovelace","email":"ada@example.com"},
#  {"id":2,"name":"Alan Turing","email":"alan@example.com"}]
```

### Get a single user

Fetches one user by its numeric id. If no user has that id, it returns `404` with an error message.

Example:

```bash
curl http://localhost:3000/users/1
# {"id":1,"name":"Ada Lovelace","email":"ada@example.com"}

curl http://localhost:3000/users/9999
# 404 {"error":"User not found"}
```

### Create a user

Adds a new user to the store. Both `name` and `email` are required. On success it returns `201` with the new user and the id it was given. If either field is missing, it returns `400`.

Example:

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Grace Hopper","email":"grace@example.com"}'
# 201 {"id":3,"name":"Grace Hopper","email":"grace@example.com"}
```

### In-memory data store

`db/store.js` stands in for a real database, so the project runs with no setup. It starts with two users and gives out ids from 3 onwards.

Example:

```js
const store = require("./db/store");
store.createUser({ name: "Grace Hopper", email: "grace@example.com" });
store.getUserById(3); // { id: 3, name: "Grace Hopper", ... }
```

### Developer tooling and tests

npm scripts for running, testing and linting the project. The tests use Node's built-in test runner and `supertest`, and they never start a real server.

Example:

```bash
npm run dev         # start on http://localhost:3000 with auto-reload
PORT=4000 npm run dev
npm test            # run the test suite
npm run lint        # run ESLint
```

## Bug Fixes

### Lorem ipsum dolor sit amet

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Bug code: LOREM-001.

### Consectetur adipiscing elit

Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Bug code: LOREM-002.

## Extra Notes

- First release : This is the first release of the project, so there are no bug fixes or breaking changes yet.
- No persistence : The store lives in memory, so all data resets every time the server restarts.
- Shared test state : All tests in one process share the same store, so a test that creates a user changes what later tests see.
- Minimal validation : `POST /users` only checks that `name` and `email` are present. It does not check the email format or reject duplicates.
- No update or delete : There are no `PUT`, `PATCH` or `DELETE` endpoints for users yet.
- Claude Code setup : `CLAUDE.md` and project permission rules are included (allow `npm test`, ask before `git push`, deny reading `.env`).
- License : MIT
