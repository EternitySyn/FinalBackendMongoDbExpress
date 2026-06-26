import { z } from "zod"

const createGameSchema = z.object({
  name: z.string({ required_error: "name is required" }).min(4, "name cannot be empty"),
  price: z.number().min(0).default(0),
  studio: z.string().default("Sin estudio"),
  tags: z.string().default("Sin tags"),
  stock: z.number({ required_error: "stock is required" }).int().min(0).default(0)
})

const updateGameSchema = createGameSchema.partial()

const idParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format")
})

export { createGameSchema, updateGameSchema, idParamSchema }