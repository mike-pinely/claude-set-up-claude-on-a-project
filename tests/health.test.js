const test = require("node:test");
const assert = require("node:assert");
const request = require("supertest");

const app = require("../server");

test("GET /health returns exactly { status: 'ok' } and nothing else", async () => {
  const res = await request(app).get("/health");

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: "ok" });
  assert.strictEqual(res.text, '{"status":"ok"}');
});

test("GET /health responds with JSON in UTF-8", async () => {
  const res = await request(app).get("/health");

  assert.strictEqual(
    res.headers["content-type"],
    "application/json; charset=utf-8",
  );
});

test("GET /health returns the same response on repeated calls", async () => {
  const responses = await Promise.all(
    Array.from({ length: 5 }, () => request(app).get("/health")),
  );

  for (const res of responses) {
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body, { status: "ok" });
  }
});

test("GET /health ignores query strings", async () => {
  const res = await request(app).get("/health?status=down&verbose=true");

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: "ok" });
});

test("GET /health ignores a request body", async () => {
  const res = await request(app)
    .get("/health")
    .set("Content-Type", "application/json")
    .send(JSON.stringify({ status: "down" }));

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: "ok" });
});

test("GET /health/ with a trailing slash behaves like /health", async () => {
  const res = await request(app).get("/health/");

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: "ok" });
});

test("GET /HEALTH matches case-insensitively (Express default routing)", async () => {
  const res = await request(app).get("/HEALTH");

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: "ok" });
});

test("GET /health/extra returns 404 (no sub-routes)", async () => {
  const res = await request(app).get("/health/extra");

  assert.strictEqual(res.status, 404);
});

test("HEAD /health returns 200 with JSON headers and no body", async () => {
  const res = await request(app).head("/health");

  assert.strictEqual(res.status, 200);
  assert.match(res.headers["content-type"], /application\/json/);
  assert.ok(!res.text);
});

test("OPTIONS /health returns 200 and advertises only GET and HEAD", async () => {
  const res = await request(app).options("/health");

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.headers.allow, "GET,HEAD");
});

for (const method of ["put", "patch", "delete"]) {
  test(`${method.toUpperCase()} /health returns 404, not 405`, async () => {
    // Express returns 404 for unmatched methods by default. A strict REST API
    // would return 405 Method Not Allowed with an Allow header; this test
    // documents the current behaviour rather than asserting that ideal.
    const res = await request(app)[method]("/health");

    assert.strictEqual(res.status, 404);
    assert.match(res.headers["content-type"], /text\/html/);
  });
}
