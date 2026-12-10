import bcrypt from "bcrypt";
import { createUser, findByEmail } from "../repositories/user.repository.js";

export async function register(req, res) {
  const { name, email, password } = req.body;

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ name, email, passwordHash });

  res.status(201).json({ data: user });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await findByEmail(email);
  const passwordOk =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordOk)
    return res.status(401).json({ message: "Invalid email or password" });

  res
    .status(200)
    .json({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
}
