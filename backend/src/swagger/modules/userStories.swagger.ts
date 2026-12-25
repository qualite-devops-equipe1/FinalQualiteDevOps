import { SwaggerModule } from "../swagger.types"
import {
  jsonBody,
  jsonResponse,
  pathParam,
  ref,
  response,
  securedOperation,
} from "../helpers"

export const userStoriesSwagger: SwaggerModule = {
  paths: {
    "/api/user-stories": {
      get: securedOperation({
        tags: ["User Stories"],
        summary: "Retrieve the list of user stories",
        description: "Retrieve user stories belonging to the specified sprint.",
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
          "200": jsonResponse("List successfully retrieved", {
            type: "object",
            properties: {
              data: {
                type: "array",
                items: ref("UserStory"),
              },
            },
          }),
          "400": response("sprintId query parameter is required"),
          "401": response("Unauthorized"),
        },
      }),
      post: securedOperation({
        tags: ["User Stories"],
        summary: "Create a new user story",
        requestBody: jsonBody(ref("CreateUserStoryInput")),
        responses: {
          "201": jsonResponse(
            "User story successfully created",
            ref("UserStoryResponse"),
          ),
        },
      }),
    },
    "/api/user-stories/{id}": {
      get: securedOperation({
        tags: ["User Stories"],
        summary: "Get a user story by ID",
        parameters: [pathParam("id")],
        responses: {
          "200": jsonResponse("User story found", ref("UserStoryResponse")),
          "404": response("User story not found"),
        },
      }),
      put: securedOperation({
        tags: ["User Stories"],
        summary: "Update a user story",
        parameters: [pathParam("id")],
        requestBody: jsonBody(ref("UpdateUserStoryInput")),
        responses: {
          "200": jsonResponse(
            "User story updated successfully",
            ref("UserStoryResponse"),
          ),
          "404": response("User story not found"),
        },
      }),
      delete: securedOperation({
        tags: ["User Stories"],
        summary: "Delete a user story",
        parameters: [pathParam("id")],
        responses: {
          "200": jsonResponse("User story deleted successfully", {
            type: "object",
            properties: {
              success: { type: "boolean", example: true },
              message: { type: "string" },
            },
          }),
          "404": response("User story not found"),
        },
      }),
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
        data: ref("UserStory"),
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
