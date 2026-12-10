import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  date: z.coerce.date(),
  price: z.number().min(0),
  ticketsAvailable: z.number().int().min(0),
});
