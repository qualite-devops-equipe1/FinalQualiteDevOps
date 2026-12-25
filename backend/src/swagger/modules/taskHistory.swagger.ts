import { SwaggerModule } from "../swagger.types"
import {
  jsonResponse,
  pathParam,
  ref,
  response,
  securedOperation,
} from "../helpers"

export const taskHistorySwagger: SwaggerModule = {
  tags: [
    {
      name: "TaskHistory",
      description: "Historique des changements de statut des tâches",
    },
  ],

  paths: {
    "/api/task-history/task/{taskId}": {
      get: securedOperation({
        tags: ["TaskHistory"],
        summary: "Récupérer l'historique d'une tâche",
        description:
          "Retourne tout l'historique des changements de statut associés à une tâche.",
        parameters: [pathParam("taskId", "ID de la tâche")],
        responses: {
          "200": jsonResponse("Historique récupéré avec succès", {
            type: "array",
            items: ref("TaskHistory"),
          }),
          "401": response("Non autorisé"),
          "403": response("Accès refusé"),
          "404": response("Tâche non trouvée"),
        },
      }),
    },

    "/api/task-history/{historyId}": {
      get: securedOperation({
        tags: ["TaskHistory"],
        summary: "Récupérer un enregistrement historique",
        description: "Retourne un seul historique de changement de statut.",
        parameters: [pathParam("historyId", "ID de l'historique")],
        responses: {
          "200": jsonResponse("Historique trouvé", ref("TaskHistory")),
          "401": response("Non autorisé"),
          "404": response("Historique non trouvé"),
        },
      }),
    },
  },

  definitions: {
    TaskHistory: {
      type: "object",
      properties: {
        _id: { type: "string" },
        taskId: {
          type: "object",
          properties: {
            _id: { type: "string" },
            title: { type: "string" },
            status: { type: "string" },
          },
        },
        fromStatus: {
          type: "string",
          enum: ["TODO", "INPROGRESS", "STANDBY", "DONE"],
        },
        toStatus: {
          type: "string",
          enum: ["TODO", "INPROGRESS", "STANDBY", "DONE"],
        },
        changedBy: {
          type: "object",
          properties: {
            _id: { type: "string" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            email: { type: "string" },
          },
        },
        reason: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
  },
}
