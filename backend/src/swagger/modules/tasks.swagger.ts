import { SwaggerModule } from "../swagger.types"
import {
  jsonBody,
  jsonResponse,
  pathParam,
  ref,
  response,
  securedOperation,
} from "../helpers"

// Séries d'erreurs reprises par plusieurs opérations de ce module
const erreurs_401_403_404 = {
  "401": response("Non authentifié"),
  "403": response("Accès refusé"),
  "404": response("Tâche non trouvée"),
}

export const tasksSwagger: SwaggerModule = {
  paths: {
    "/api/tasks": {
      post: securedOperation({
        tags: ["Tasks"],
        summary: "Créer une tâche",
        description:
          "Permet à l'étudiant de créer une tâche dans une user story.",
        requestBody: jsonBody(ref("CreateTaskInput")),
        responses: {
          "201": jsonResponse("Tâche créée avec succès", ref("TaskResponse")),
          "400": response("Requête invalide (erreurs Zod ou règles métier)"),
          "401": response("Non authentifié"),
          "403": response("Seul l'étudiant du projet peut créer une tâche"),
          "404": response("User story non trouvée"),
        },
      }),
    },

    "/api/tasks/userStory/{userStoryId}": {
      get: securedOperation({
        tags: ["Tasks"],
        summary: "Récupérer les tâches d'une user story",
        parameters: [pathParam("userStoryId")],
        responses: {
          "200": jsonResponse("Liste des tâches", ref("TasksListResponse")),
          "401": response("Non authentifié"),
          "404": response("User story non trouvée"),
        },
      }),
    },

    "/api/tasks/{id}": {
      get: securedOperation({
        tags: ["Tasks"],
        summary: "Obtenir une tâche par ID",
        parameters: [pathParam("id")],
        responses: {
          "200": jsonResponse("Tâche trouvée", ref("TaskResponse")),
          ...erreurs_401_403_404,
        },
      }),

      put: securedOperation({
        tags: ["Tasks"],
        summary: "Modifier une tâche",
        description: "Permet de modifier tous les champs sauf le statut.",
        parameters: [pathParam("id")],
        requestBody: jsonBody(ref("UpdateTaskInput")),
        responses: {
          "200": jsonResponse("Tâche mise à jour", ref("TaskResponse")),
          "400": response("Requête invalide"),
          "401": response("Non authentifié"),
          "403": response("Accès refusé"),
          "404": response("Tâche non trouvée"),
        },
      }),

      delete: securedOperation({
        tags: ["Tasks"],
        summary: "Supprimer une tâche",
        parameters: [pathParam("id")],
        responses: {
          "200": jsonResponse("Tâche supprimée", ref("SuccessResponse")),
          ...erreurs_401_403_404,
        },
      }),
    },

    "/api/tasks/{id}/status": {
      patch: securedOperation({
        tags: ["Tasks"],
        summary: "Changer le statut d'une tâche",
        parameters: [pathParam("id")],
        requestBody: jsonBody(ref("UpdateTaskStatusInput")),
        responses: {
          "200": jsonResponse(
            "Statut mis à jour + historique enregistré",
            ref("TaskResponse"),
          ),
          "400": response("Statut invalide ou déjà appliqué"),
          "401": response("Non authentifié"),
          "403": response("Accès refusé"),
          "404": response("Tâche non trouvée"),
        },
      }),
    },
  },

  definitions: {
    Task: {
      type: "object",
      properties: {
        _id: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        estimatedHours: { type: "number" },
        status: {
          type: "string",
          enum: ["TODO", "INPROGRESS", "STANDBY", "DONE"],
        },
        reason: { type: "string" },
        assignedId: ref("User"),
        userStoryId: {
          type: "object",
          properties: {
            _id: { type: "string" },
            title: { type: "string" },
          },
        },
        createdAt: { type: "string" },
        updatedAt: { type: "string" },
      },
    },

    CreateTaskInput: {
      type: "object",
      required: ["userStoryId"],
      properties: {
        title: { type: "string", example: "Créer la page Login" },
        description: { type: "string", example: "UI + logique" },
        userStoryId: { type: "string", example: "69262d8e999a691ae1700d45" },
        estimatedHours: { type: "number", example: 5 },
        assignedId: { type: "string", example: "69262d8e999a691ae1700d3d" },
      },
    },

    UpdateTaskInput: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        userStoryId: { type: "string" },
        estimatedHours: { type: "number" },
        assignedId: { type: "string" },
      },
    },

    UpdateTaskStatusInput: {
      type: "object",
      required: ["status"],
      properties: {
        status: {
          type: "string",
          enum: ["TODO", "INPROGRESS", "STANDBY", "DONE"],
        },
      },
    },

    TaskResponse: {
      type: "object",
      properties: {
        data: ref("Task"),
      },
    },

    TasksListResponse: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: ref("Task"),
        },
      },
    },

    SuccessResponse: {
      type: "object",
      properties: {
        success: { type: "boolean", example: true },
        message: { type: "string" },
      },
    },
  },
}
