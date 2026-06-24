const requireRole = (...roles) => (req, res, next) => {
  const userLogged = req.userLogged

  if (!userLogged || !roles.includes(userLogged.role)) {
    return res.status(403).json({ success: false, error: "Forbidden: insufficient permissions" })
  }

  next()
}

export { requireRole }