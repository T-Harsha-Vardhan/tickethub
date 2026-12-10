import * as eventRepository from "../repositories/event.repository.js";

export const listEvents = async (req, res) => {
  const events = await eventRepository.findAll();

  res.status(200).json({ data: events });
};

export const getEvent = async (req, res) => {
  const id = Number(req.params.id);

  const event = await eventRepository.findById(id);

  if (!event) return res.status(404).json({ message: "Event not found" });

  res.status(200).json({ data: event });
};

export const createEvent = async (req, res) => {
  const { title, date, price, ticketsAvailable } = req.body;

  const event = await eventRepository.create({
    title,
    date,
    price,
    ticketsAvailable,
  });

  res.status(201).json({ data: event });
};
