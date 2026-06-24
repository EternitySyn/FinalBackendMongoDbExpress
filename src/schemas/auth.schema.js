import { z } from "zod"

const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#_-]).{8,}$/

const registerSchema = z.object({
  username: z.string({ required_error: "username is required" }).min(3, "username must be at least 3 characters"),
  email: z.string({ required_error: "email is required" }).email("Invalid email format"),
  password: z.string({ required_error: "password is required" })
    .regex(passwordRegex, "Invalid password. It must contain at least 8 characters, one uppercase letter, one number, and one special character.")
})

const loginSchema = z.object({
  email: z.string({ required_error: "email is required" }).email("Invalid email format"),
  password: z.string({ required_error: "password is required" }).min(1, "password is required")
})

export { registerSchema, loginSchema }