import swaggerJSDoc from "swagger-jsdoc"
import swaggerUi from "swagger-ui-express"
import { swaggerManager } from "./swagger.manager"
import { env } from "../config/env"

const swaggerOptions: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Gestion PFE",
      version: "1.0.0",
      description: "Documentation complète de l'API PFE",
      contact: {
        name: "Équipe PFE",
        email: "pfe@example.com",
      },
    },
    servers: [
      {
        url: env.SWAGGER_SERVER_URL,
        description: "Serveur de développement",
      },
    ],
  },
  apis: ["./src/routers/*.ts", "./src/controllers/*.ts"],
}

const baseSwaggerSpec = swaggerJSDoc(swaggerOptions)

export const getFullSwaggerSpec = () => {
  const mergedSpec = swaggerManager.getMergedSpec()

  return {
    ...baseSwaggerSpec,
    ...mergedSpec,
  }
}

export { swaggerUi }
