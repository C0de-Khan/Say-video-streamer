import { z } from "zod";

export const uploadSchema =
z.object({
  title: z.string().min(3),
  description: z.string()
});