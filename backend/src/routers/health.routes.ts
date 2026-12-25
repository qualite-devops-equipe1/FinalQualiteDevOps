import { Router } from "express"
import mongoose from "mongoose"

const healthRouter = Router()

// Endpoint technique public : vérifie la disponibilité de l'API et de MongoDB.
healthRouter.get("/", (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1
  res.status(databaseReady ? 200 : 503).json({
    status: databaseReady ? "ok" : "unavailable",
    database: databaseReady ? "connected" : "disconnected",
  })
})

export default healthRouter
