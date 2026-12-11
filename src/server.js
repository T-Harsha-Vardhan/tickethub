import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js";
import eventRouter from "./routes/event.routes.js";
import bookingRouter from "./routes/booking.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
  res.status(200).json({ message: "[HEALTH] OK" });
});

app.use("/auth", authRouter);
app.use("/events", eventRouter);
app.use("/bookings", bookingRouter);

app.use(errorMiddleware);

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
