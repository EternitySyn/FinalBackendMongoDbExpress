import express from 'express'
import { connectDb } from './config/mongoDbConnection.js';
import { GameRouter } from './routes/gameRouter.js';
import { AuthRouter } from './routes/authRouter.js';
import { authMiddleware } from './middlewares/authMiddleware.js';
import cors from "cors"
import { config } from 'dotenv';
config()

const entorno = "dev"
let PORT = 3000

if (entorno === "dev") {
  PORT = process.env.PORT || 3000
}

const server = express()
server.use(express.json())
server.use(cors())

server.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API REST con Express y MongoDB"
  })
})
server.use("/games", authMiddleware, GameRouter)
server.use("/auth", AuthRouter)

server.listen(PORT, () => {
  connectDb()
  console.log(`Servidor en escucha por el puerto http://localhost:${PORT}`)
})

export { server }