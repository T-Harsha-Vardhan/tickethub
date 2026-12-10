import bcrypt from "bcrypt";
import { createUser } from "../repositories/user.repository.js";

export async function register(req, res) {
  const { name, email, password } = req.body;

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ name, email, passwordHash });

  res.status(201).json({ data: user });
}
