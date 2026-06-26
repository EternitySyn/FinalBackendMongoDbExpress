import { Game } from "../models/GameModel.js"

const getGames = async (req, res) => {
  try {
    const userLogged = req.userLogged
    const { available, studio, tags } = req.query

    const filters = { userId: userLogged.id }
    if (available !== undefined) filters.available = available === "true"
    if (studio) filters.studio = studio
    if (tags) filters.tags = tags

    const filterGames = await Game.find(filters, { userId: 0 })

    res.json({ success: true, data: filterGames, message: "Games fetched successfully" })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error fetching Games" })
  }
}

const getGame = async (req, res) => {
  try {
    const { id } = req.params
    const foundGame = await Game.findById(id, { userId: 0 })
    if (!foundGame) return res.status(404).json({ success: false, error: "Not found" })
    res.json({ success: true, data: foundGame, message: "Game fetched successfully" })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error fetching game" })
  }
}

const createGame = async (req, res) => {
  try {
    const body = req.body
    const userLogged = req.userLogged

    const newGame = await Game.create({
      ...body,
      available: body.stock > 0,
      userId: userLogged.id
    })

    const { userId, ...publicDataGame } = newGame.toObject()

    res.json({ success: true, data: publicDataGame, message: "Game created successfully" })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error creating game" })
  }
}

const updateGame = async (req, res) => {
  try {
    const { id } = req.params
    const body = req.body

    const updateData = { ...body }
    if (body.stock !== undefined) updateData.available = body.stock > 0

    const updatedGame = await Game.findByIdAndUpdate(id, updateData, { new: true, projection: { userId: 0 } })

    if (!updatedGame) {
      return res.status(404).json({ success: false, error: "Game not found" })
    }

    res.json({ success: true, data: updatedGame, message: "Game updated successfully" })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error updating game" })
  }
}

const deleteGame = async (req, res) => {
  try {
    const { id } = req.params
    const deletedGame = await Game.findByIdAndDelete(id)

    if (!deletedGame) {
      return res.status(404).json({ success: false, error: "Game not found" })
    }

    const game = deletedGame.toObject()
    delete game.userId

    res.json({ success: true, data: game, message: "Game deleted successfully" })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error deleting game" })
  }
}

const getAllGames = async (req, res) => {
  try {
    const { available, studio, tags } = req.query

    const filters = {}
    if (available !== undefined) filters.available = available === "true"
    if (studio) filters.studio = studio
    if (tags) filters.tags = tags

    const games = await Game.find(filters)

    res.json({ success: true, data: games, message: "All games fetched successfully" })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error fetching games" })
  }
}

const deleteAnyGame = async (req, res) => {
  try {
    const { id } = req.params

    const deletedGame = await Game.findByIdAndDelete(id)

    if (!deletedGame) {
      return res.status(404).json({ success: false, error: "Game not found" })
    }

    const game = deletedGame.toObject()
    delete game.userId

    res.json({ success: true, data: game, message: "Game deleted successfully" })
  } catch (error) {
    res.status(400).json({ success: false, error: "Fatal error occurred" })
  }
}

export { getGames, getGame, createGame, updateGame, deleteGame, getAllGames, deleteAnyGame }