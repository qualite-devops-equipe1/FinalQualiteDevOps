import { ValidationStatus } from "../../models/enums"
import { SwaggerModule } from "../swagger.types"
import {
  jsonBody,
  jsonResponse,
  pathParam,
  ref,
  response,
  securedOperation,
} from "../helpers"

export const validationSwagger: SwaggerModule = {
  paths: {
    "/api/validation": {
      post: securedOperation({
        tags: ["Validations"],
        summary: "Créer une nouvelle validation",
        description:
          "Permet à un encadrant universitaire ou entreprise de valider ou rejeter une tâche.",
        requestBody: jsonBody(ref("CreateValidationInput")),
        responses: {
          "201": jsonResponse(
            "Validation créée avec succès",
            ref("ValidationResponse"),
          ),
          "400": response("Requête invalide"),
          "401": response("Non autorisé"),
        },
      }),
    },
    "/api/validation/task/{taskId}": {
      get: securedOperation({
        tags: ["Validations"],
        summary: "Obtenir les validations par ID de tâche",
        description:
          "Récupère toutes les validations pour une tâche spécifique.",
        parameters: [pathParam("taskId", "ID de la tâche")],
        responses: {
          "200": jsonResponse(
            "Liste des validations",
            ref("ValidationsListResponse"),
          ),
          "401": response("Non autorisé"),
        },
      }),
    },
    "/api/validation/userStory/{userStoryId}": {
      get: securedOperation({
        tags: ["Validations"],
        summary: "Obtenir les validations par ID de user story",
        description:
          "Récupère toutes les validations pour une user story spécifique.",
        parameters: [pathParam("userStoryId", "ID de la user story")],
        responses: {
          "200": jsonResponse(
            "Liste des validations",
            ref("ValidationsListResponse"),
          ),
          "401": response("Non autorisé"),
        },
      }),
    },
    "/api/validation/sprint/{sprintId}": {
      get: securedOperation({
        tags: ["Validations"],
        summary: "Obtenir les validations par ID de sprint",
        description:
          "Récupère toutes les validations pour un sprint spécifique.",
        parameters: [pathParam("sprintId", "ID du sprint")],
        responses: {
          "200": jsonResponse(
            "Liste des validations",
            ref("ValidationsListResponse"),
          ),
          "401": response("Non autorisé"),
        },
      }),
    },
  },
  definitions: {
    Validation: {
      type: "object",
      properties: {
        _id: {
          type: "string",
          example: "60d0fe4f5311236168a109ca",
        },
        taskId: {
          type: "string",
          example: "60d0fe4f5311236168a109cb",
        },
        validatorId: {
          type: "string",
          example: "60d0fe4f5311236168a109cc",
        },
        status: {
          type: "string",
          enum: Object.values(ValidationStatus),
          example: "VALIDATED",
        },
        meetingId: {
          type: "string",
          example: "60d0fe4f5311236168a109cd",
        },
        note: {
          type: "string",
          example: "Cette validation nécessite une discussion.",
        },
        createdAt: {
          type: "string",
          format: "date-time",
        },
        updatedAt: {
          type: "string",
          format: "date-time",
        },
      },
    },
    CreateValidationInput: {
      type: "object",
      required: ["taskId", "status"],
      properties: {
        taskId: {
          type: "string",
          example: "60d0fe4f5311236168a109cb",
        },
        status: {
          type: "string",
          enum: Object.values(ValidationStatus),
          example: "VALIDATED",
        },
        meetingId: {
          type: "string",
          example: "60d0fe4f5311236168a109cd",
        },
        note: {
          type: "string",
          example: "Note optionnelle pour la validation.",
        },
      },
    },
    ValidationResponse: {
      type: "object",
      properties: {
        data: ref("Validation"),
      },
    },
    ValidationsListResponse: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: ref("Validation"),
        },
      },
    },
  },
}
