import { pool } from "../db.js";

// Builds the WHERE clause once, so findAll and countAll always filter the same way.
function buildWhere({ q, minPrice, maxPrice }) {
  const params = [];
  const conditions = [];

  if (q) {
    params.push(`%${q}%`);
    conditions.push(`title ILIKE $${params.length}`);
  }

  // !== undefined (not a plain if), because 0 is a valid price but falsy.
  if (minPrice !== undefined) {
    params.push(minPrice);
    conditions.push(`price >= $${params.length}`);
  }

  if (maxPrice !== undefined) {
    params.push(maxPrice);
    conditions.push(`price <= $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  return { where, params };
}

export async function findAll({ limit, offset, ...filters }) {
  const { where, params } = buildWhere(filters);

  params.push(limit, offset);

  const result = await pool.query(
    `SELECT id, title, date, price, tickets_available AS "ticketsAvailable"
     FROM events
     ${where}
     ORDER BY date ASC, id ASC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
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

export async function countAll(filters = {}) {
  const { where, params } = buildWhere(filters);

  const result = await pool.query(
    `SELECT COUNT(*) FROM events ${where}`,
    params,
  );

  return Number(result.rows[0].count);
}

export async function decrementTickets(id, quantity, db = pool) {
  const result = await db.query(
    'UPDATE events SET tickets_available = tickets_available - $2 WHERE id = $1 AND tickets_available >= $2 RETURNING id, title, date, price, tickets_available AS "ticketsAvailable"',
    [id, quantity],
  );

  return result.rows[0];
}
