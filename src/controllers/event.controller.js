import * as eventRepository from "../repositories/event.repository.js";

export const listEvents = async (req, res) => {
  const { q, page, limit } = req.validatedQuery;

  const offset = (page - 1) * limit;

  const [items, total] = await Promise.all([
    eventRepository.findAll({ q, limit, offset }),
    eventRepository.countAll({ q }),
  ]);

  res
    .status(200)
    .json({ items, page, limit, total, totalPages: Math.ceil(total / limit) });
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
