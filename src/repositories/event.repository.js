import { pool } from "../db.js";

// Builds the WHERE clause once, so findAll and countAll always filter the same way.
function buildWhere({ q }) {
  const params = [];
  let where = "";

  if (q) {
    params.push(`%${q}%`);
    where = `WHERE title ILIKE $${params.length}`;
  }

  return { where, params };
}

export async function findAll({ q, limit, offset }) {
  const { where, params } = buildWhere({ q });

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

export async function countAll({ q } = {}) {
  const { where, params } = buildWhere({ q });

  const result = await pool.query(
    `SELECT COUNT(*) FROM events ${where}`,
    params,
  );

  return Number(result.rows[0].count);
}
