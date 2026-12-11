import express from "express";
import {
  createEvent,
  getEvent,
  listEvents,
} from "../controllers/event.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createEventSchema, listEventSchema } from "../schemas/event.schema.js";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", validate(listEventSchema, "query"), listEvents);
router.get("/:id", getEvent);
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  validate(createEventSchema),
  createEvent,
);

export default router;
