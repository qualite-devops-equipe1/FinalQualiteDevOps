import { z } from "zod"
import dotenv from "dotenv"

dotenv.config()

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.coerce.number().default(3000),
  MONGODB_URI: z.url(),
  JWT_SECRET: z.string(),
  CORS_ORIGIN: z.url(),
  API_BASE_URL: z.url(),
  SWAGGER_SERVER_URL: z.url(),
})

const _env = envSchema.safeParse(process.env)

if (!_env.success) {
  console.error(_env.error!.issues)
  process.exit(1)
}

export const env = _env.data
