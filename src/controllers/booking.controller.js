import * as eventRepository from "../repositories/event.repository.js";
import * as bookingRepository from "../repositories/booking.repository.js";

export async function createBooking(req, res) {
  const { eventId, quantity } = req.body;
  const userId = req.user.id;

  const event = await eventRepository.findById(eventId);

  if (!event) return res.status(404).json({ message: "Event not found" });

  const updated = await eventRepository.decrementTickets(eventId, quantity);

  if (!updated) return res.status(409).json({ message: "Not enough tickets" });

  const booking = await bookingRepository.createBooking({
    userId,
    eventId,
    quantity,
  });

  res.status(201).json(booking);
}
