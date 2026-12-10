import express from "express";

const app = express();

app.use(express.json());

const events = [];

app.get("/health", (req, res) => {
  res.status(200).json({ message: "[HEALTH] OK" });
});

app.get("/events", (req, res) => {
  res.status(200).json({ data: events });
});

app.get("/events/:id", (req, res) => {
  const id = Number(req.params.id);

  const event = events?.find((e) => e.id === id);

  if (!event) return res.status(404).json({ message: "Event not found" });

  res.status(200).json({ data: event });
});

app.post("/events", (req, res) => {
  const { title, date, price, ticketsAvailable } = req.body;

  const newEvent = {
    id: events.length + 1,
    title,
    date,
    price,
    ticketsAvailable,
  };

  events.push(newEvent);

  res.status(201).json({ data: newEvent });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
