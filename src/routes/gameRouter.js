import { Router } from "express"
import { validate } from "../middlewares/validate.js"
import { requireRole } from "../middlewares/roleMiddleware.js"
import { createGameSchema, updateGameSchema, idParamSchema } from "../schemas/game.schema.js"
import { getGames, getGame, createGame, updateGame, deleteGame, getAllGames, deleteAnyGame } from "../controllers/gameControllers.js"

const GameRouter = Router()

GameRouter.get("/all", requireRole("admin"), getAllGames)
GameRouter.delete("/all/:id", requireRole("admin"), validate(idParamSchema, "params"), deleteAnyGame)

GameRouter.get("/", getGames)
GameRouter.get("/:id", validate(idParamSchema, "params"), getGame)
GameRouter.post("/", validate(createGameSchema), createGame)
GameRouter.put("/:id", validate(idParamSchema, "params"), validate(updateGameSchema), updateGame)
GameRouter.delete("/:id", validate(idParamSchema, "params"), deleteGame)

export { GameRouter }