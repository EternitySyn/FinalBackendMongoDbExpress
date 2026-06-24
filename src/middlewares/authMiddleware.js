import jwt from "jsonwebtoken"
import { z } from "zod"
import { config } from "dotenv"
config()

const tokenPayloadSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().email(),
  role: z.enum(["user", "admin"])
})

const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, error: "Unauthorized" })
  }

  const token = header.split(" ")[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const result = tokenPayloadSchema.safeParse(decoded)

    if (!result.success) {
      return res.status(401).json({ success: false, error: "Invalid token payload" })
    }

    req.userLogged = result.data

    next()
  } catch (e) {
    res.status(401).json({ success: false, error: e.message })
  }
}

export { authMiddleware }