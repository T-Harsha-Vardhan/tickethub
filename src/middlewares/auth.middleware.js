import { verifyAccessToken } from "../utils/tokens.js";

export const requireAuth = (req, res, next) => {
  const accessToken = req.cookies["access-token"];

  if (!accessToken)
    return res.status(401).json({ message: "Not authenticated" });

  try {
    const payload = verifyAccessToken(accessToken);

    req.user = { id: payload.sub, role: payload.role };

    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authenticated" });
  }
};

export const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role)
    return res.status(403).json({ message: "Forbidden" });

  next();
};
