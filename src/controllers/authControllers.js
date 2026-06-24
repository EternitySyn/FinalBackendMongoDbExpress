import { User } from "../models/UserModel.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { config } from "dotenv"
config()

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body

    const foundUser = await User.findOne({ email })

    if (foundUser) {
      return res.status(409).json({ success: false, error: "Conflict, user already exists" })
    }

    const hashPassword = await bcrypt.hash(password, 10)

    const role = email === process.env.ADMIN_EMAIL ? "admin" : "user"

    const newUser = await User.create({ username, email, password: hashPassword, role })

    const publicDataUser = {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt
    }

    const token = jwt.sign(
      { id: newUser._id, username: newUser.username, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    )

    res.status(201).json({
      success: true,
      data: { ...publicDataUser, token },
      message: "User registered successfully"
    })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error registering user" })
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body

    const foundUser = await User.findOne({ email })

    if (!foundUser) {
      return res.status(401).json({ success: false, error: "Unauthorized" })
    }

    const isValid = await bcrypt.compare(password, foundUser.password)

    if (!isValid) {
      return res.status(401).json({ success: false, error: "Unauthorized" })
    }

    const payload = { id: foundUser._id, username: foundUser.username, email: foundUser.email, role: foundUser.role }
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" })

    res.status(200).json({ success: true, data: { token }, message: "Login successful" })
  } catch (error) {
    res.status(500).json({ success: false, error: "Error logging in" })
  }
}

export { register, login }