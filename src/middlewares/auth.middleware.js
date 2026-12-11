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
