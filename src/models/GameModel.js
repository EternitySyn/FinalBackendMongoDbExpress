import { Schema, model } from "mongoose"

const gameSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, default: 0 },
  studio: { type: String, default: "Sin estudio" },
  tags: { type: String, default: "Sin tags" },
  stock: { type: Number, default: 0 },
  available: { type: Boolean, default: false },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true }
}, {
  versionKey: false,
  timestamps: true
})

const Game = model("Game", gameSchema)

export { Game }