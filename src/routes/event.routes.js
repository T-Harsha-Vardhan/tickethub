import express from "express";
import {
  createEvent,
  getEvent,
  listEvents,
} from "../controllers/event.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createEventSchema } from "../schemas/event.schema.js";

const router = express.Router();

router.get("/", listEvents);
router.get("/:id", getEvent);
router.post("/", validate(createEventSchema), createEvent);

export default router;
