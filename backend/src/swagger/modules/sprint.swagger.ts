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
  "401": response("Unauthorized"),
  "403": response("Forbidden"),
  "404": response("Sprint not found"),
}

export const sprintSwagger: SwaggerModule = {
  paths: {
    "/api/sprints": {
      post: securedOperation({
        tags: ["Sprints"],
        summary: "Create a new sprint",
        description: "Create a sprint for a project",
        requestBody: jsonBody(ref("CreateSprintInput")),
        responses: {
          "201": jsonResponse(
            "Sprint created successfully",
            ref("SprintResponse"),
          ),
          "400": response("Invalid request"),
          "401": response("Unauthorized"),
          "403": response("Forbidden"),
        },
      }),
    },

    "/api/sprints/project/{projectId}": {
      get: securedOperation({
        tags: ["Sprints"],
        summary: "Get sprints by project",
        description: "Retrieve all sprints belonging to a project",
        parameters: [pathParam("projectId", "Project ID")],
        responses: {
          "200": jsonResponse("Sprints retrieved successfully", {
            type: "object",
            properties: {
              data: {
                type: "array",
                items: ref("Sprint"),
              },
            },
          }),
          "401": response("Unauthorized"),
          "403": response("Forbidden"),
        },
      }),
    },

    "/api/sprints/{id}": {
      get: securedOperation({
        tags: ["Sprints"],
        summary: "Get sprint by ID",
        description: "Retrieve a sprint by its identifier",
        parameters: [pathParam("id", "Sprint ID")],
        responses: {
          "200": jsonResponse("Sprint found", ref("SprintResponse")),
          ...erreurs_401_403_404,
        },
      }),
      put: securedOperation({
        tags: ["Sprints"],
        summary: "Update a sprint",
        description: "Update sprint details",
        parameters: [pathParam("id", "Sprint ID")],
        requestBody: jsonBody(ref("UpdateSprintInput")),
        responses: {
          "200": jsonResponse(
            "Sprint updated successfully",
            ref("SprintResponse"),
          ),
          ...erreurs_401_403_404,
        },
      }),
      delete: securedOperation({
        tags: ["Sprints"],
        summary: "Delete sprint",
        description: "Remove a sprint permanently",
        parameters: [pathParam("id", "Sprint ID")],
        responses: {
          "200": jsonResponse(
            "Sprint deleted successfully",
            ref("SuccessResponse"),
          ),
          ...erreurs_401_403_404,
        },
      }),
    },
  },

  definitions: {
    Sprint: {
      type: "object",
      properties: {
        _id: { type: "string", example: "678abcde9012fd1234567890" },
        projectId: {
          oneOf: [
            { type: "string", example: "507f1f77bcf86cd799439011" },
            {
              type: "object",
              properties: {
                _id: { type: "string" },
                title: { type: "string" },
                description: { type: "string" },
              },
            },
          ],
        },
        title: { type: "string", example: "Sprint 1" },
        startDate: {
          type: "string",
          format: "date-time",
          example: "2024-01-10T00:00:00.000Z",
        },
        endDate: {
          type: "string",
          format: "date-time",
          example: "2024-01-20T00:00:00.000Z",
        },
        order: { type: "integer", minimum: 1, example: 1 },
        status: {
          type: "string",
          enum: ["PLANNED", "IN_PROGRESS", "COMPLETED", "DONE"],
          example: "PLANNED",
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },

    CreateSprintInput: {
      type: "object",
      required: ["title", "startDate", "endDate", "order", "projectId"],
      properties: {
        title: { type: "string", minLength: 1, maxLength: 100 },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        order: { type: "integer", minimum: 1, example: 1 },
        projectId: { type: "string" },
      },
    },

    UpdateSprintInput: {
      type: "object",
      properties: {
        title: { type: "string", minLength: 1, maxLength: 100 },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        order: { type: "integer", minimum: 1, example: 1 },
        status: {
          type: "string",
          enum: ["PLANNED", "IN_PROGRESS", "COMPLETED", "DONE"],
        },
      },
    },

    SprintResponse: {
      type: "object",
      properties: {
        data: ref("Sprint"),
      },
    },

    SuccessResponse: {
      type: "object",
      properties: {
        success: { type: "boolean", example: true },
        message: {
          type: "string",
          example: "Operation completed successfully",
        },
      },
    },
  },
}
