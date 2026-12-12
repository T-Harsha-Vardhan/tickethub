import { pool } from "../db.js";
import * as eventRepository from "../repositories/event.repository.js";
import * as bookingRepository from "../repositories/booking.repository.js";

// Books tickets as ONE unit: decrement + insert both happen, or neither does.
// Returns the booking, or null if there were not enough tickets.
export async function bookTickets({ userId, eventId, quantity }) {
  const client = await pool.connect(); // one connection for the whole transaction

  try {
    await client.query("BEGIN");

    const updated = await eventRepository.decrementTickets(
      eventId,
      quantity,
      client,
    );

    if (!updated) {
      await client.query("ROLLBACK");
      return null;
    }

    const booking = await bookingRepository.createBooking(
      { userId, eventId, quantity },
      client,
    );

    await client.query("COMMIT");
    return booking;
  } catch (err) {
    await client.query("ROLLBACK"); // undo the decrement if anything failed
    throw err;
  } finally {
    client.release(); // always give the connection back to the pool
  }
}
