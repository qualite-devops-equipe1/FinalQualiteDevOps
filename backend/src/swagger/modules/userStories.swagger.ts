import { SwaggerModule } from "../swagger.types"

export const userStoriesSwagger: SwaggerModule = {
  paths: {
    "/api/user-stories": {
      get: {
        tags: ["User Stories"],
        summary: "Retrieve the list of user stories",
        description: "Retrieve user stories belonging to the specified sprint.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "sprintId",
            in: "query",
            required: true,
            schema: { type: "string" },
            description: "ID of the sprint.",
          },
        ],
        responses: {
          "200": {
            description: "List successfully retrieved",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/UserStory" },
                    },
                  },
                },
              },
            },
          },
          "400": { description: "sprintId query parameter is required" },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["User Stories"],
        summary: "Create a new user story",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateUserStoryInput" },
            },
          },
        },
        responses: {
          "201": {
            description: "User story successfully created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UserStoryResponse" },
              },
            },
          },
        },
      },
    },
    "/api/user-stories/{id}": {
      get: {
        tags: ["User Stories"],
        summary: "Get a user story by ID",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "User story found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UserStoryResponse" },
              },
            },
          },
          "404": { description: "User story not found" },
        },
      },
      put: {
        tags: ["User Stories"],
        summary: "Update a user story",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateUserStoryInput" },
            },
          },
        },
        responses: {
          "200": {
            description: "User story updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UserStoryResponse" },
              },
            },
          },
          "404": { description: "User story not found" },
        },
      },
      delete: {
        tags: ["User Stories"],
        summary: "Delete a user story",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "User story deleted successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string" },
                  },
                },
              },
            },
          },
          "404": { description: "User story not found" },
        },
      },
    },
  },
  definitions: {
    UserStory: {
      type: "object",
      properties: {
        _id: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        priority: { type: "number", minimum: 0, maximum: 5 },
        sprintId: {
          oneOf: [
            { type: "string" },
            {
              type: "object",
              properties: {
                _id: { type: "string" },
                title: { type: "string" },
              },
            },
          ],
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
    UserStoryResponse: {
      type: "object",
      properties: {
        data: { $ref: "#/components/schemas/UserStory" },
      },
    },
    CreateUserStoryInput: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        priority: { type: "number", minimum: 0, maximum: 5, default: 0 },
        sprintId: { type: "string" },
      },
      required: ["title"],
    },
    UpdateUserStoryInput: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        priority: { type: "number", minimum: 0, maximum: 5 },
        sprintId: { type: "string" },
      },
    },
  },
}
