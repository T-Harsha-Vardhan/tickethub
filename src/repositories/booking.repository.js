import { pool } from "../db.js";

export async function createBooking({ userId, eventId, quantity }, db = pool) {
  const result = await db.query(
    'INSERT into bookings (user_id, event_id, quantity) VALUES ($1, $2, $3) RETURNING id, user_id AS "userId", event_id AS "eventId", quantity, created_at AS "createdAt"',
    [userId, eventId, quantity],
  );

  return result.rows[0];
}
