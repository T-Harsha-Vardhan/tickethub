import { pool } from "../db.js";

export async function findAll({ limit, offset }) {
  const result = await pool.query(
    `SELECT id, title, date, price, tickets_available AS "ticketsAvailable" FROM events ORDER BY date ASC, id ASC LIMIT $1 OFFSET $2`,
    [limit, offset],
  );

  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT id, title, date, price, tickets_available AS "ticketsAvailable" FROM events WHERE id = $1`,
    [id],
  );

  return result.rows[0];
}

export async function create(data) {
  const { title, date, price, ticketsAvailable } = data;

  const result = await pool.query(
    `INSERT INTO events (title, date, price, tickets_available)
   VALUES ($1, $2, $3, $4)
   RETURNING id, title, date, price, tickets_available AS "ticketsAvailable"`,
    [title, date, price, ticketsAvailable],
  );

  return result.rows[0];
}

export async function countAll() {
  const result = await pool.query(`SELECT COUNT(*) FROM events`);

  return Number(result.rows[0].count);
}
