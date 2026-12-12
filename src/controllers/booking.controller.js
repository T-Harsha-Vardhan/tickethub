import * as eventRepository from "../repositories/event.repository.js";
import * as bookingService from "../services/booking.service.js";

export async function createBooking(req, res) {
  const { eventId, quantity } = req.body;
  const userId = req.user.id;

  const event = await eventRepository.findById(eventId);

  if (!event) return res.status(404).json({ message: "Event not found" });

  const booking = await bookingService.bookTickets({
    userId,
    eventId,
    quantity,
  });

  if (!booking) return res.status(409).json({ message: "Not enough tickets" });

  res.status(201).json(booking);
}
