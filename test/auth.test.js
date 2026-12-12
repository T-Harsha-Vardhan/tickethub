import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { resetDb, startServer, stopServer, json } from "./helpers.js";

let server;
let baseUrl;

before(async () => {
  ({ server, baseUrl } = await startServer());
});

beforeEach(async () => {
  await resetDb();
});

after(async () => {
  await stopServer(server);
});

const user = {
  name: "Test User",
  email: "test@example.com",
  password: "test@1234",
};

test("register creates a user and never returns the password", async () => {
  const res = await json(baseUrl, "POST", "/auth/register", { body: user });

  assert.equal(res.status, 201);
  assert.equal(res.body.email, user.email);
  assert.equal(res.body.role, "user");
  assert.equal(res.body.passwordHash, undefined);
  assert.equal(res.body.password, undefined);
});

test("registering the same email twice returns 409", async () => {
  await json(baseUrl, "POST", "/auth/register", { body: user });
  const res = await json(baseUrl, "POST", "/auth/register", { body: user });

  assert.equal(res.status, 409);
});

test("login with the wrong password returns 401", async () => {
  await json(baseUrl, "POST", "/auth/register", { body: user });

  const res = await json(baseUrl, "POST", "/auth/login", {
    body: { email: user.email, password: "wrong-password" },
  });

  assert.equal(res.status, 401);
});

test("login with the right password returns 200 and sets both cookies", async () => {
  await json(baseUrl, "POST", "/auth/register", { body: user });

  const res = await json(baseUrl, "POST", "/auth/login", {
    body: { email: user.email, password: user.password },
  });

  assert.equal(res.status, 200);
  assert.ok(res.cookie.includes("access-token="));
  assert.ok(res.cookie.includes("refresh-token="));
});
