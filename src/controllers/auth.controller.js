import bcrypt from "bcrypt";
import {
  createUser,
  findByEmail,
  findById,
} from "../repositories/user.repository.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens.js";

export async function register(req, res) {
  const { name, email, password } = req.body;

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ name, email, passwordHash });

  res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await findByEmail(email);
  const passwordOk =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordOk)
    return res.status(401).json({ message: "Invalid email or password" });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  res.cookie("access-token", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refresh-token", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
}

export async function me(req, res) {
  const user = await findById(req.user.id);

  if (!user) return res.status(404).json({ message: "User not found" });

  res
    .status(200)
    .json({ id: user.id, name: user.name, email: user.email, role: user.role });
}

export async function refresh(req, res) {
  const token = req.cookies["refresh-token"];

  try {
    const payload = verifyRefreshToken(token);

    const user = await findById(payload.sub);

    if (!user) return res.status(401).json({ message: "Invalid token" });

    const newAccessToken = signAccessToken(user);

    res.cookie("access-token", newAccessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({ message: "Token refreshed" });
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

export async function logout(req, res) {
  res.clearCookie("access-token");
  res.clearCookie("refresh-token");
  res.status(200).json({ message: "Logged out" });
}
