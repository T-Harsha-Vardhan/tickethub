import express from "express";
import {
  createEvent,
  getEvent,
  listEvents,
} from "../controllers/event.controller.js";

const router = express.Router();

router.get("/", listEvents);
router.get("/:id", getEvent);
router.post("/", createEvent);

export default router;
