const test = require("node:test");
const assert = require("node:assert");
const request = require("supertest");

const app = require("../server");

// The in-memory store is shared by every test in this process, so these
// tests never assume a fixed user count or fixed ids. They work with the ids
// returned by POST and compare list lengths before and after.

test("POST /users with name and email returns 201 and the new user", async () => {
  const res = await request(app)
    .post("/users")
    .send({ name: "Grace Hopper", email: "grace@example.com" });

  assert.strictEqual(res.status, 201);
  assert.strictEqual(typeof res.body.id, "number");
  assert.strictEqual(res.body.name, "Grace Hopper");
  assert.strictEqual(res.body.email, "grace@example.com");
});

test("GET /users/:id returns the user created by POST", async () => {
  const created = await request(app)
    .post("/users")
    .send({ name: "Katherine Johnson", email: "katherine@example.com" });

  const res = await request(app).get(`/users/${created.body.id}`);

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, created.body);
});

test("GET /users includes a newly created user", async () => {
  const before = await request(app).get("/users");

  const created = await request(app)
    .post("/users")
    .send({ name: "Margaret Hamilton", email: "margaret@example.com" });

  const after = await request(app).get("/users");

  assert.strictEqual(after.body.length, before.body.length + 1);
  assert.ok(after.body.some((user) => user.id === created.body.id));
});

test("POST /users with only a name returns 400 and an error message", async () => {
  const res = await request(app).post("/users").send({ name: "No Email" });

  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(res.body, { error: "name and email are required" });
});

test("POST /users with only an email returns 400 and an error message", async () => {
  const res = await request(app)
    .post("/users")
    .send({ email: "noname@example.com" });

  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(res.body, { error: "name and email are required" });
});

test("POST /users with empty-string name and email returns 400 and creates nothing", async () => {
  const before = await request(app).get("/users");

  const emptyName = await request(app)
    .post("/users")
    .send({ name: "", email: "empty@example.com" });
  const emptyEmail = await request(app)
    .post("/users")
    .send({ name: "Empty Email", email: "" });

  const after = await request(app).get("/users");

  assert.strictEqual(emptyName.status, 400);
  assert.deepStrictEqual(emptyName.body, {
    error: "name and email are required",
  });
  assert.strictEqual(emptyEmail.status, 400);
  assert.deepStrictEqual(emptyEmail.body, {
    error: "name and email are required",
  });
  assert.strictEqual(after.body.length, before.body.length);
});

// Current behaviour: the route does Number("abc"), which is NaN, so no user
// matches and it answers 404 "User not found". A 400 for a malformed id might
// be clearer, but this test pins down what the code does today.
test("GET /users/abc (non-numeric id) returns 404", async () => {
  const res = await request(app).get("/users/abc");

  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(res.body, { error: "User not found" });
});

test("two POSTs return different ids", async () => {
  const first = await request(app)
    .post("/users")
    .send({ name: "First User", email: "first@example.com" });
  const second = await request(app)
    .post("/users")
    .send({ name: "Second User", email: "second@example.com" });

  assert.strictEqual(first.status, 201);
  assert.strictEqual(second.status, 201);
  assert.notStrictEqual(first.body.id, second.body.id);
});
