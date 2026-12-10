import express from "express";
import { registerSchema } from "../schemas/auth.schema.js";
import { register } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = express.Router();

router.post("/register", validate(registerSchema), register);

export default router;
