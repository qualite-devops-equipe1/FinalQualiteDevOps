import { SwaggerModule } from "../swagger.types"

export const authSwagger: SwaggerModule = {
  paths: {
    "/api/auth/signup": {
      post: {
        tags: ["Authentication"],
        summary: "Create a new user account",
        description: "Allows a user to register with a specific role",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SignupInput" },
            },
          },
        },
        responses: {
          "201": {
            description: "User successfully registered",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/User" },
              },
            },
          },
          "400": {
            description: "Invalid request or email already in use",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "500": { description: "Internal server error" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "User login",
        description:
          "Authenticates a user and returns a JWT bearer token. In Swagger UI, click Authorize and enter the returned token as Bearer <token> before calling protected endpoints.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginInput" },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginResponse" },
                example: {
                  token:
                    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example.signature",
                  user: {
                    _id: "507f1f77bcf86cd799439011",
                    email: "john.doe@example.com",
                    role: "ETUDIANT",
                  },
                },
              },
            },
          },
          "401": {
            description: "Invalid credentials",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "500": { description: "Internal server error" },
        },
      },
    },
    "/api/auth/refresh-token": {
      post: {
        tags: ["Authentication"],
        summary: "Refresh JWT token",
        description:
          "Generates a new JWT token using the refreshToken cookie returned by login.",
        parameters: [
          {
            name: "refreshToken",
            in: "cookie",
            required: true,
            schema: { type: "string" },
            description: "Refresh token cookie returned by the login endpoint.",
          },
        ],
        responses: {
          "200": {
            description: "Token successfully refreshed",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RefreshTokenResponse" },
              },
            },
          },
          "400": {
            description: "Refresh token missing in cookies",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "401": {
            description: "Invalid or expired refresh token",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "500": { description: "Internal server error" },
        },
      },
    },
    "/api/auth/users/by-email/{email}": {
      get: {
        tags: ["Authentication"],
        summary: "Get a user by email",
        description:
          "Returns a user account by email. Authentication required.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "email",
            in: "path",
            required: true,
            schema: { type: "string", format: "email" },
            description: "Email address of the user.",
          },
        ],
        responses: {
          "200": {
            description: "User retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          "401": {
            description: "Unauthorized (missing or invalid token)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "404": { description: "User not found" },
          "500": { description: "Internal server error" },
        },
      },
    },
  },

  definitions: {
    SignupInput: {
      type: "object",
      required: ["firstName", "lastName", "email", "password", "role"],
      properties: {
        firstName: { type: "string", example: "John" },
        lastName: { type: "string", example: "Doe" },
        email: {
          type: "string",
          format: "email",
          example: "john.doe@example.com",
        },
        password: { type: "string", example: "<mot-de-passe>" },
        role: {
          type: "string",
          enum: ["ETUDIANT", "ENCADRANT_UNIVERSITAIRE", "ENCADRANT_ENTREPRISE"],
          example: "ETUDIANT",
        },
      },
    },

    LoginInput: {
      type: "object",
      required: ["email", "password"],
      properties: {
        email: {
          type: "string",
          format: "email",
          example: "john.doe@example.com",
        },
        password: { type: "string", example: "<mot-de-passe>" },
      },
    },

    LoginResponse: {
      type: "object",
      properties: {
        token: {
          type: "string",
          description: "JWT token valid for 15 minutes",
          example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        },
        user: { $ref: "#/components/schemas/User" },
      },
    },

    RefreshTokenResponse: {
      type: "object",
      properties: {
        token: {
          type: "string",
          description: "New JWT token valid for 15 minutes",
          example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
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
        isActive: { type: "boolean", example: true },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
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
                code: { type: "number", example: 4001 },
                message: { type: "string", example: "Email already exists" },
              },
            },
            message: {
              type: "object",
              properties: {
                code: { type: "number", example: 4001 },
                message: { type: "string", example: "Email already exists" },
              },
            },
          },
        },
      },
    },
  },
}
