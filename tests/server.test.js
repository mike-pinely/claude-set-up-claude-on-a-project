const test = require("node:test");
const assert = require("node:assert");
const request = require("supertest");

const app = require("../server");

test("server exports an Express app without starting a server", () => {
  assert.strictEqual(typeof app, "function");
  assert.strictEqual(typeof app.listen, "function");
  assert.strictEqual(typeof app.use, "function");
});

test("health router is mounted at /health", async () => {
  const res = await request(app).get("/health");

  assert.strictEqual(res.status, 200);
  assert.match(res.headers["content-type"], /application\/json/);
  assert.deepStrictEqual(res.body, { status: "ok" });
});

test("users router is mounted at /users", async () => {
  const res = await request(app).get("/users");

  assert.strictEqual(res.status, 200);
  assert.match(res.headers["content-type"], /application\/json/);
  assert.ok(Array.isArray(res.body));
});

test("unknown routes return 404", async () => {
  const res = await request(app).get("/does-not-exist");

  assert.strictEqual(res.status, 404);
});

test("unsupported methods on a mounted path return 404", async () => {
  const res = await request(app).post("/health");

  assert.strictEqual(res.status, 404);
});

test("express.json() parses JSON request bodies", async () => {
  const res = await request(app)
    .post("/users")
    .send({ name: "Grace Hopper", email: "grace@example.com" });

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.name, "Grace Hopper");
  assert.strictEqual(res.body.email, "grace@example.com");
  assert.strictEqual(typeof res.body.id, "number");
});

test("malformed JSON body returns 400", async () => {
  const res = await request(app)
    .post("/users")
    .set("Content-Type", "application/json")
    .send('{"name": "Broken",');

  assert.strictEqual(res.status, 400);
});

test("non-JSON body is not parsed, so required fields are missing", async () => {
  const res = await request(app)
    .post("/users")
    .set("Content-Type", "text/plain")
    .send("name=Grace&email=grace@example.com");

  assert.strictEqual(res.status, 400);
  assert.deepStrictEqual(res.body, { error: "name and email are required" });
});
