import { SwaggerModule } from "../swagger.types"

export const reportsSwagger: SwaggerModule = {
  paths: {
    "/api/reports/report-file/{filename}": {
      get: {
        tags: ["Reports (Uploaded Versions)"],
        summary: "Download an uploaded report file",
        description:
          "Serves a previously uploaded file. A valid bearer token is required.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "filename",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "Stored filename returned as part of the report file URL.",
          },
        ],
        responses: {
          "200": {
            description: "Report file",
            content: {
              "application/pdf": {
                schema: { type: "string", format: "binary" },
              },
            },
          },
          "401": { description: "Unauthorized" },
          "404": { description: "File not found" },
        },
      },
    },
    "/api/reports": {
      post: {
        tags: ["Reports (Uploaded Versions)"],
        summary: "Upload a Report (Create a new version)",
        description:
          "Uploads a PDF report for the authenticated student. In Swagger UI: authenticate first with POST /api/auth/login, click Authorize, enter Bearer <token>, then choose a PDF in reportFile and execute the request.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  reportFile: {
                    type: "string",
                    format: "binary",
                    description: "Report file (PDF only).",
                  },
                  notes: {
                    type: "string",
                    description: "Optional notes for the report.",
                    example: "Version finale du rapport de stage",
                  },
                },
                required: ["reportFile"],
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Report successfully created and file stored",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ReportResponse" },
                example: {
                  data: {
                    _id: "507f1f77bcf86cd799439012",
                    versionNumber: 1,
                    originalFileName: "rapport-final.pdf",
                    fileUrl: "http://api.example.test/api/reports/report-file/reportFile-1700000000-123.pdf",
                    notes: "Version finale du rapport de stage",
                  },
                },
              },
            },
          },
          "400": {
            description:
              "Missing reportFile, invalid file type, or file exceeds 5 MB",
          },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden" },
        },
      },

      get: {
        tags: ["Reports (Uploaded Versions)"],
        summary: "Get all reports associated with the user's projects",
        description: "Accessible by all project actors (Student, Supervisors).",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "List of reports retrieved",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ReportsListResponse",
                },
              },
            },
          },
          "401": { description: "Unauthorized" },
        },
      },
    },

    "/api/reports/{reportId}": {
      get: {
        tags: ["Reports (Uploaded Versions)"],
        summary: "View details of a report by ID",
        description:
          "Available to authenticated students who belong to the report's project.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "reportId",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "ID of the ReportVersion document",
          },
        ],
        responses: {
          "200": {
            description: "Report retrieved successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ReportResponse" },
              },
            },
          },
          "404": { description: "Report not found" },
          "401": { description: "Unauthorized" },
          "403": { description: "User is not a member of the report's project" },
        },
      },

      patch: {
        tags: ["Reports (Uploaded Versions)"],
        summary: "Update report metadata",
        description:
          "Only the user who uploaded the report is authorized to update metadata.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "reportId",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "ID of the ReportVersion document",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ReportUpdate" },
            },
          },
        },
        responses: {
          "200": {
            description: "Report updated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ReportResponse" },
              },
            },
          },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden (Not the report author)" },
          "404": { description: "Report not found" },
        },
      },

      delete: {
        tags: ["Reports (Uploaded Versions)"],
        summary: "Delete a report",
        description:
          "Only the user who uploaded the report is authorized to delete it.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "reportId",
            in: "path",
            required: true,
            schema: { type: "string" },
            description: "ID of the ReportVersion document",
          },
        ],
        responses: {
          "204": { description: "Report deleted successfully" },
          "403": { description: "Forbidden (Not the report author)" },
          "404": { description: "Report not found" },
        },
      },
    },
  },
  tags: [
    {
      name: "Reports (Uploaded Versions)",
      description:
        "Management of PDF report versions uploaded by the student (/api/reports)",
    },
  ],

  definitions: {
    ReportResponse: {
      type: "object",
      properties: {
        data: { $ref: "#/components/schemas/Report" },
      },
    },

    ReportsListResponse: {
      type: "object",
      properties: {
        success: { type: "boolean", example: true },
        data: {
          type: "array",
          items: { $ref: "#/components/schemas/Report" },
        },
      },
    },

    Report: {
      type: "object",
      properties: {
        _id: { type: "string" },
        projectId: { type: "string" },
        versionNumber: {
          type: "integer",
          description:
            "Auto-incremented version number (Corrected type: integer)",
        },
        fileUrl: {
          type: "string",
          description: "URL of the stored file (e.g., Cloudinary URL)",
        },
        notes: {
          type: "string",
          description: "Accompanying notes for the report version",
        },
        originalFileName: { type: "string" },
        uploadedBy: { $ref: "#/components/schemas/User" },
        createdAt: { type: "string", format: "date-time" },
      },
    },

    ReportUpdate: {
      type: "object",
      properties: {
        notes: { type: "string", description: "New notes or comments." },
      },
    },
  },
}
