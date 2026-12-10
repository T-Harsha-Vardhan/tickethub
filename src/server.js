import express from "express";
import { pool } from "./db.js";

const app = express();

app.use(express.json());

const events = [];

app.get("/health", (req, res) => {
  res.status(200).json({ message: "[HEALTH] OK" });
});

app.get("/events", async (req, res) => {
  const result = await pool.query(
    'SELECT id, title, date, price, tickets_available AS "ticketsAvailable" FROM events ORDER BY date ASC',
  );
  res.status(200).json({ data: result.rows });
});

app.get("/events/:id", async (req, res) => {
  const id = Number(req.params.id);

  const result = await pool.query(
    `SELECT id, title, date, price, tickets_available AS "ticketsAvailable"
   FROM events WHERE id = $1`,
    [id],
  );

  if (result.rows.length === 0)
    return res.status(404).json({ message: "Event not found" });

  res.status(200).json({ data: result.rows[0] });
});

app.post("/events", async (req, res) => {
  const { title, date, price, ticketsAvailable } = req.body;

  const result = await pool.query(
    `INSERT INTO events (title, date, price, tickets_available)
   VALUES ($1, $2, $3, $4)
   RETURNING id, title, date, price, tickets_available AS "ticketsAvailable"`,
    [title, date, price, ticketsAvailable],
  );

  res.status(201).json({ data: result.rows[0] });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
