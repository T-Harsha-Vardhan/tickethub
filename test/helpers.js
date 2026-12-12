import app from "../src/app.js";
import { pool } from "../src/db.js";

// Starts the app on a random free port. Refuses to run against a non-test database.
export async function startServer() {
  if (!process.env.DATABASE_URL?.includes("_test")) {
    throw new Error(
      "Refusing to run tests: DATABASE_URL does not point at a *_test database",
    );
  }

  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  return { server, baseUrl: `http://localhost:${server.address().port}` };
}

// Empties every table and restarts ids at 1, so each test starts from a known state.
export async function resetDb() {
  await pool.query(
    "TRUNCATE bookings, events, users RESTART IDENTITY CASCADE",
  );
}

export async function stopServer(server) {
  server?.close();
  await pool.end();
}

// Registers a user, optionally promotes them to admin in the database,
// logs in, and returns { id, cookie }. Promote BEFORE login, because the
// role is written into the access token at login time.
export async function createUserAndLogin(
  baseUrl,
  { email = "user@example.com", role = "user" } = {},
) {
  const password = "test@1234";

  await json(baseUrl, "POST", "/auth/register", {
    body: { name: "Test", email, password },
  });

  if (role !== "user") {
    await pool.query("UPDATE users SET role = $1 WHERE email = $2", [
      role,
      email,
    ]);
  }

  const res = await json(baseUrl, "POST", "/auth/login", {
    body: { email, password },
  });

  return { id: res.body.id, cookie: res.cookie };
}

// Small wrapper so tests read cleanly: json(baseUrl, "POST", "/auth/register", { body })
export async function json(baseUrl, method, path, { body, cookie } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  return {
    status: res.status,
    body: text ? JSON.parse(text) : null,
    // "name=value; name2=value2", ready to send back as a Cookie header
    cookie: res.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; "),
  };
}
