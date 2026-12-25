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
  "403": response("Access denied (not the owner of the project)"),
  "404": response("Project not found"),
}

export const projectsSwagger: SwaggerModule = {
  paths: {
    "/api/projects": {
      get: securedOperation({
        tags: ["Projects"],
        summary: "Get all projects",
        description: "Retrieve the list of projects based on the user's role",
        responses: {
          "200": jsonResponse(
            "Projects retrieved successfully",
            ref("ProjectsListResponse"),
          ),
          "401": response("Unauthorized (missing or invalid token)"),
          "403": response("Access denied"),
        },
      }),
      post: securedOperation({
        tags: ["Projects"],
        summary: "Create a new project",
        description: "Allows a student to create their PFE project",
        requestBody: jsonBody(ref("CreateProjectInput")),
        responses: {
          "201": jsonResponse(
            "Project created successfully",
            ref("ProjectResponse"),
          ),
          "400": jsonResponse("Invalid request", ref("ErrorResponse")),
          "401": response("Unauthorized"),
          "403": response(
            "Access denied (not a student or student already has a project)",
          ),
        },
      }),
    },

    "/api/projects/my-project": {
      get: securedOperation({
        tags: ["Projects"],
        summary: "Get my project",
        description: "Retrieve the project for the authenticated user",
        responses: {
          "200": jsonResponse(
            "Project retrieved successfully",
            ref("ProjectResponse"),
          ),
          "401": response("Unauthorized"),
          "404": response("No project found for this user"),
        },
      }),
    },

    "/api/projects/{id}": {
      get: securedOperation({
        tags: ["Projects"],
        summary: "Get a project by ID",
        description: "Retrieve a specific project by its ID",
        parameters: [pathParam("id", "Project ID")],
        responses: {
          "200": jsonResponse("Project found", ref("ProjectResponse")),
          "401": response("Unauthorized"),
          "403": response(
            "Access denied (user does not have access to this project)",
          ),
          "404": response("Project not found"),
        },
      }),
      put: securedOperation({
        tags: ["Projects"],
        summary: "Update an existing project",
        description: "Allows the student owner to update their project",
        parameters: [pathParam("id", "Project ID")],
        requestBody: jsonBody(ref("UpdateProjectInput")),
        responses: {
          "200": jsonResponse(
            "Project updated successfully",
            ref("ProjectResponse"),
          ),
          "400": response("Invalid request"),
          "401": response("Unauthorized"),
          "403": response("Access denied (not the owner of the project)"),
          "404": response("Project not found"),
        },
      }),
      delete: securedOperation({
        tags: ["Projects"],
        summary: "Delete a project",
        description: "Allows the student owner to delete their project",
        parameters: [pathParam("id", "Project ID")],
        responses: {
          "200": jsonResponse(
            "Project deleted successfully",
            ref("SuccessResponse"),
          ),
          ...erreurs_401_403_404,
        },
      }),
    },

    "/api/projects/{id}/archive": {
      patch: securedOperation({
        tags: ["Projects"],
        summary: "Archive a project",
        description: "Allows the student owner to archive their project",
        parameters: [pathParam("id", "Project ID")],
        responses: {
          "200": jsonResponse(
            "Project archived successfully",
            ref("ProjectResponse"),
          ),
          ...erreurs_401_403_404,
        },
      }),
    },
  },

  definitions: {
    Project: {
      type: "object",
      properties: {
        _id: { type: "string", example: "507f1f77bcf86cd799439011" },
        title: { type: "string", example: "PFE Management Application" },
        description: {
          type: "string",
          example:
            "Development of a full platform for managing end-of-study projects",
        },
        state: {
          type: "string",
          enum: ["ACTIVE", "ARCHIVED", "COMPLETED"],
          example: "ACTIVE",
        },
        academicSupervisor: ref("User"),
        companySupervisor: ref("User"),
        student: ref("User"),
        startDate: {
          type: "string",
          format: "date-time",
          example: "2024-01-15T00:00:00.000Z",
        },
        endDate: {
          type: "string",
          format: "date-time",
          example: "2024-06-15T00:00:00.000Z",
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },

    CreateProjectInput: {
      type: "object",
      required: [
        "title",
        "description",
        "academicSupervisor",
        "companySupervisor",
        "startDate",
        "endDate",
      ],
      properties: {
        title: {
          type: "string",
          minLength: 1,
          maxLength: 100,
          example: "PFE Management Application",
        },
        description: {
          type: "string",
          minLength: 1,
          maxLength: 1000,
          example: "Development of a platform to manage PFE projects lifecycle",
        },
        academicSupervisor: {
          type: "string",
          example: "507f1f77bcf86cd799439011",
          description: "University supervisor ID",
        },
        companySupervisor: {
          type: "string",
          example: "507f1f77bcf86cd799439012",
          description: "Company supervisor ID",
        },
        startDate: {
          type: "string",
          format: "date-time",
          example: "2024-01-15T00:00:00.000Z",
        },
        endDate: {
          type: "string",
          format: "date-time",
          example: "2024-06-15T00:00:00.000Z",
        },
      },
    },

    UpdateProjectInput: {
      type: "object",
      properties: {
        title: {
          type: "string",
          example: "Updated PFE Management Application",
        },
        description: {
          type: "string",
          example: "Updated project description",
        },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        state: {
          type: "string",
          enum: ["ACTIVE", "ARCHIVED", "COMPLETED"],
        },
      },
    },

    User: {
      type: "object",
      properties: {
        _id: { type: "string", example: "507f1f77bcf86cd799439011" },
        firstName: { type: "string", example: "John" },
        lastName: { type: "string", example: "Doe" },
        email: {
          type: "string",
          format: "email",
          example: "john.doe@example.com",
        },
        role: {
          type: "string",
          enum: ["ETUDIANT", "ENCADRANT_UNIVERSITAIRE", "ENCADRANT_ENTREPRISE"],
          example: "ETUDIANT",
        },
      },
    },

    ProjectResponse: {
      type: "object",
      properties: {
        data: ref("Project"),
      },
    },

    ProjectsListResponse: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: ref("Project"),
        },
      },
    },

    SuccessResponse: {
      type: "object",
      properties: {
        success: { type: "boolean", example: true },
        message: { type: "string", example: "Project deleted successfully" },
      },
    },

    ErrorResponse: {
      type: "object",
      properties: {
        error: {
          type: "object",
          properties: {
            id: { type: "string" },
            code: {
              type: "object",
              properties: {
                code: { type: "number", example: 4000 },
                message: { type: "string", example: "Internal server error" },
              },
            },
            message: {
              type: "object",
              properties: {
                code: { type: "number", example: 4000 },
                message: { type: "string", example: "Internal server error" },
              },
            },
          },
        },
      },
    },
  },
}
