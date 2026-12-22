import dotenv from "dotenv"
import mongoose from "mongoose"
import app from "./app"
import { env } from "./config/env"

dotenv.config()

const PORT = env.PORT || 3000

mongoose
  .connect(env.MONGODB_URI || "")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.log(err)
  })

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
    console.log(` Documentation Swagger: ${env.SWAGGER_SERVER_URL}/api-docs`)
    console.log(` JSON Swagger: ${env.SWAGGER_SERVER_URL}/api-docs/json`)
    console.log(` Modules: ${env.SWAGGER_SERVER_URL}/api-docs/modules`)
})
