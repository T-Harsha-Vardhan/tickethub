import express from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createBookingSchema } from "../schemas/booking.schema.js";
import { createBooking } from "../controllers/booking.controller.js";

const router = express.Router();

router.post("/", requireAuth, validate(createBookingSchema), createBooking);

export default router;
