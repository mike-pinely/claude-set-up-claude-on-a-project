const { describe, it } = require("node:test");
const assert = require("node:assert");

const store = require("../db/store");

// NOTE: the store keeps state at module level, so every test in this file
// shares it. Tests below avoid assuming a fixed user count and instead
// compare before/after or look up the ids they just created.

describe("store module", () => {
  it("exports getAllUsers, getUserById and createUser", () => {
    assert.deepStrictEqual(Object.keys(store).sort(), [
      "createUser",
      "getAllUsers",
      "getUserById",
    ]);
    for (const fn of Object.values(store)) {
      assert.strictEqual(typeof fn, "function");
    }
  });
});

describe("getAllUsers", () => {
  it("returns an array", () => {
    assert.ok(Array.isArray(store.getAllUsers()));
  });

  it("includes the seed users", () => {
    const users = store.getAllUsers();
    assert.deepStrictEqual(
      users.find((u) => u.id === 1),
      { id: 1, name: "Ada Lovelace", email: "ada@example.com" },
    );
    assert.deepStrictEqual(
      users.find((u) => u.id === 2),
      { id: 2, name: "Alan Turing", email: "alan@example.com" },
    );
  });

  it("every user has a numeric id, a name and an email", () => {
    for (const user of store.getAllUsers()) {
      assert.strictEqual(typeof user.id, "number");
      assert.ok("name" in user);
      assert.ok("email" in user);
    }
  });

  it("has unique ids across all users", () => {
    const ids = store.getAllUsers().map((u) => u.id);
    assert.strictEqual(new Set(ids).size, ids.length);
  });

  // SURPRISING BEHAVIOUR (not a failing test): getAllUsers returns the
  // internal array itself, not a copy, so callers can mutate store state.
  it("returns the same internal array reference on each call", () => {
    assert.strictEqual(store.getAllUsers(), store.getAllUsers());
  });
});

describe("getUserById", () => {
  it("returns the matching user for an existing id", () => {
    assert.deepStrictEqual(store.getUserById(1), {
      id: 1,
      name: "Ada Lovelace",
      email: "ada@example.com",
    });
  });

  it("returns undefined for an id that does not exist", () => {
    const maxId = Math.max(...store.getAllUsers().map((u) => u.id));
    assert.strictEqual(store.getUserById(maxId + 1000), undefined);
  });

  it("returns undefined for 0 and negative ids", () => {
    assert.strictEqual(store.getUserById(0), undefined);
    assert.strictEqual(store.getUserById(-1), undefined);
  });

  // Uses strict equality, so a string id does not match. The route converts
  // with Number() first, so this is fine in practice, but callers must pass
  // a number.
  it("returns undefined for a string id, even if numerically equal", () => {
    assert.strictEqual(store.getUserById("1"), undefined);
  });

  it("returns undefined for NaN", () => {
    assert.strictEqual(store.getUserById(NaN), undefined);
  });

  it("returns undefined for undefined, null and non-integer ids", () => {
    assert.strictEqual(store.getUserById(undefined), undefined);
    assert.strictEqual(store.getUserById(null), undefined);
    assert.strictEqual(store.getUserById(1.5), undefined);
  });
});

describe("createUser", () => {
  it("returns a user with an id, name and email", () => {
    const user = store.createUser({
      name: "Grace Hopper",
      email: "grace@example.com",
    });
    assert.strictEqual(typeof user.id, "number");
    assert.strictEqual(user.name, "Grace Hopper");
    assert.strictEqual(user.email, "grace@example.com");
    assert.deepStrictEqual(Object.keys(user).sort(), ["email", "id", "name"]);
  });

  it("adds exactly one user to getAllUsers", () => {
    const before = store.getAllUsers().length;
    const user = store.createUser({
      name: "Linus",
      email: "linus@example.com",
    });
    const after = store.getAllUsers();
    assert.strictEqual(after.length, before + 1);
    assert.ok(after.includes(user));
  });

  it("makes the new user retrievable by getUserById", () => {
    const user = store.createUser({ name: "Barbara", email: "b@example.com" });
    assert.strictEqual(store.getUserById(user.id), user);
  });

  it("assigns ids that are unique and increment by one", () => {
    const a = store.createUser({ name: "A", email: "a@example.com" });
    const b = store.createUser({ name: "B", email: "b2@example.com" });
    const c = store.createUser({ name: "C", email: "c@example.com" });
    assert.strictEqual(b.id, a.id + 1);
    assert.strictEqual(c.id, b.id + 1);
  });

  it("assigns an id greater than every existing id", () => {
    const maxBefore = Math.max(...store.getAllUsers().map((u) => u.id));
    const user = store.createUser({ name: "New", email: "new@example.com" });
    assert.ok(user.id > maxBefore);
  });

  it("ignores extra properties, including a caller-supplied id", () => {
    const user = store.createUser({
      id: 1,
      name: "Sneaky",
      email: "sneaky@example.com",
      role: "admin",
    });
    assert.notStrictEqual(user.id, 1);
    assert.strictEqual(user.role, undefined);
    // Seed user 1 is untouched.
    assert.strictEqual(store.getUserById(1).name, "Ada Lovelace");
  });

  it("allows duplicate emails (no uniqueness check)", () => {
    const a = store.createUser({ name: "Dup1", email: "dup@example.com" });
    const b = store.createUser({ name: "Dup2", email: "dup@example.com" });
    assert.notStrictEqual(a.id, b.id);
  });

  // SURPRISING BEHAVIOUR (not a failing test): the store does no validation.
  // Missing name/email are stored as undefined; only the route checks them.
  it("accepts missing name and email without validation", () => {
    const user = store.createUser({});
    assert.strictEqual(user.name, undefined);
    assert.strictEqual(user.email, undefined);
    assert.strictEqual(store.getUserById(user.id), user);
  });

  it("throws when called with no argument", () => {
    assert.throws(() => store.createUser(), TypeError);
  });
});
