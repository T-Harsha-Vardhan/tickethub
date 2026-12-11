// Fires N booking requests at the same time at a fresh event, then reports what happened.
// Usage: node scripts/race-test.js [tickets] [requests]
// Needs the server running and an admin account (it creates the event).

const BASE = "http://localhost:3000";
const TICKETS = Number(process.argv[2] ?? 10);
const REQUESTS = Number(process.argv[3] ?? 50);

const EMAIL = "developerthv@gmail.com";
const PASSWORD = "test@1234";

async function login() {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  if (!res.ok) throw new Error(`login failed: ${res.status}`);
  // keep only "name=value" of each Set-Cookie
  return res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
}

async function main() {
  const cookie = await login();
  const headers = { "Content-Type": "application/json", Cookie: cookie };

  const created = await fetch(`${BASE}/events`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: `Race test ${Date.now()}`,
      date: "2027-06-01T19:00:00Z",
      price: 10,
      ticketsAvailable: TICKETS,
    }),
  });
  const event = (await created.json()).data;
  console.log(`Created event ${event.id} with ${TICKETS} tickets`);

  // Fire everything at once (no await inside the map).
  const results = await Promise.all(
    Array.from({ length: REQUESTS }, () =>
      fetch(`${BASE}/bookings`, {
        method: "POST",
        headers,
        body: JSON.stringify({ eventId: Number(event.id), quantity: 1 }),
      }).then((r) => r.status),
    ),
  );

  const counts = {};
  for (const s of results) counts[s] = (counts[s] ?? 0) + 1;

  const after = await (await fetch(`${BASE}/events/${event.id}`)).json();

  console.log(`\n${REQUESTS} parallel requests for ${TICKETS} tickets`);
  console.log("Status codes:", counts);
  console.log("ticketsAvailable now:", after.data.ticketsAvailable);
  console.log(
    `Bookings created: ${counts[201] ?? 0}  (should be exactly ${TICKETS})`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
