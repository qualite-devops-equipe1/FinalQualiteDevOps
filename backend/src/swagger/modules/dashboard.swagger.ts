import { SwaggerModule } from "../swagger.types"
import {
  jsonResponse,
  pathParam,
  ref,
  response,
  securedOperation,
} from "../helpers"

// Séries d'erreurs reprises par plusieurs opérations de ce module
const erreurs_401_500 = {
  "401": response("Unauthorized"),
  "500": response("Internal server error"),
}

export const dashboardSwagger: SwaggerModule = {
  paths: {
    "/api/dashboard/timeline": {
      get: securedOperation({
        tags: ["Dashboard"],
        summary: "Get user timeline",
        description:
          "Retrieve chronological timeline of events across all user's projects",
        responses: {
          "200": jsonResponse(
            "Timeline retrieved successfully",
            ref("TimelineResponse"),
          ),
          ...erreurs_401_500,
        },
      }),
    },

    "/api/dashboard/overview": {
      get: securedOperation({
        tags: ["Dashboard"],
        summary: "Get dashboard overview",
        description:
          "Retrieve comprehensive overview of user's projects with statistics",
        responses: {
          "200": jsonResponse(
            "Overview retrieved successfully",
            ref("DashboardOverviewResponse"),
          ),
          ...erreurs_401_500,
        },
      }),
    },

    "/api/dashboard/project/{projectId}": {
      get: securedOperation({
        tags: ["Dashboard"],
        summary: "Get project statistics",
        description: "Retrieve detailed statistics for a specific project",
        parameters: [pathParam("projectId", "Project ID")],
        responses: {
          "200": jsonResponse(
            "Project statistics retrieved successfully",
            ref("ProjectStatsResponse"),
          ),
          "401": response("Unauthorized"),
          "403": response("Forbidden"),
          "404": response("Project not found"),
          "500": response("Internal server error"),
        },
      }),
    },

    "/api/dashboard/sprints/stats": {
      get: securedOperation({
        tags: ["Dashboard"],
        summary: "Get sprints statistics",
        description:
          "Retrieve statistics for all sprints across user's projects",
        responses: {
          "200": jsonResponse(
            "Sprints statistics retrieved successfully",
            ref("SprintsStatsResponse"),
          ),
          ...erreurs_401_500,
        },
      }),
    },

    "/api/dashboard/sprint/{sprintId}": {
      get: securedOperation({
        tags: ["Dashboard"],
        summary: "Get sprint details",
        description: "Retrieve detailed information for a specific sprint",
        parameters: [pathParam("sprintId", "Sprint ID")],
        responses: {
          "200": jsonResponse(
            "Sprint details retrieved successfully",
            ref("SprintDetailsResponse"),
          ),
          "401": response("Unauthorized"),
          "403": response("Forbidden"),
          "404": response("Sprint not found"),
          "500": response("Internal server error"),
        },
      }),
    },

    "/api/dashboard/summary": {
      get: securedOperation({
        tags: ["Dashboard"],
        summary: "Get projects summary",
        description: "Retrieve summary statistics of user's projects",
        responses: {
          "200": jsonResponse(
            "Projects summary retrieved successfully",
            ref("ProjectsSummaryResponse"),
          ),
          ...erreurs_401_500,
        },
      }),
    },

    "/api/dashboard/active-projects": {
      get: securedOperation({
        tags: ["Dashboard"],
        summary: "Get active projects",
        description: "Retrieve list of projects with active sprints",
        responses: {
          "200": jsonResponse(
            "Active projects retrieved successfully",
            ref("ActiveProjectsResponse"),
          ),
          ...erreurs_401_500,
        },
      }),
    },
  },

  definitions: {
    ProjectMember: {
      type: "object",
      properties: {
        _id: { type: "string" },
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
      },
    },

    BasicProjectInfo: {
      type: "object",
      properties: {
        _id: { type: "string" },
        title: { type: "string" },
      },
    },

    TimelineEvent: {
      type: "object",
      properties: {
        _id: { type: "string" },
        type: { type: "string" },
        date: { type: "string", format: "date-time" },
        title: { type: "string" },
        projectId: { type: "string" },
      },
    },

    ProjectStats: {
      type: "object",
      properties: {
        totalTasks: { type: "number" },
        completedTasks: { type: "number" },
        tasksInProgress: { type: "number" },
        tasksBlocked: { type: "number" },
        tasksTodo: { type: "number" },
        completionPercentage: { type: "number" },
        totalSprints: { type: "number" },
        upcomingMeetings: { type: "number" },
        recentReports: { type: "number" },
        activeSprints: { type: "number" },
      },
    },

    ProjectWithStats: {
      type: "object",
      properties: {
        _id: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        state: { type: "string" },
        student: ref("ProjectMember"),
        companySupervisor: ref("ProjectMember"),
        academicSupervisor: ref("ProjectMember"),
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
        stats: ref("ProjectStats"),
        activeSprints: { type: "number" },
      },
    },

    TimelineResponse: {
      type: "object",
      properties: {
        data: {
          type: "object",
          properties: {
            timeline: {
              type: "array",
              items: ref("TimelineEvent"),
            },
            projects: {
              type: "array",
              items: ref("BasicProjectInfo"),
            },
          },
        },
      },
    },

    DashboardOverviewResponse: {
      type: "object",
      properties: {
        data: {
          type: "object",
          properties: {
            projects: {
              type: "array",
              items: ref("ProjectWithStats"),
            },
            overallStats: {
              type: "object",
              properties: {
                totalProjects: { type: "number" },
                totalSprints: { type: "number" },
                totalTasks: { type: "number" },
                completedTasks: { type: "number" },
                tasksInProgress: { type: "number" },
                tasksBlocked: { type: "number" },
                tasksTodo: { type: "number" },
                completionPercentage: { type: "number" },
                pendingValidations: { type: "number" },
                upcomingMeetings: { type: "number" },
                recentReportVersions: { type: "number" },
              },
            },
            upcomingMeetings: {
              type: "array",
              items: { type: "object" },
            },
            recentReportVersions: {
              type: "array",
              items: { type: "object" },
            },
          },
        },
      },
    },

    TaskByStatus: {
      type: "object",
      properties: {
        _id: { type: "string" },
        count: { type: "number" },
        tasks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              _id: { type: "string" },
              title: { type: "string" },
              userStoryId: { type: "string" },
              sprintId: { type: "string" },
            },
          },
        },
      },
    },

    ValidationSummary: {
      type: "object",
      properties: {
        validated: { type: "number" },
        pending: { type: "number" },
      },
    },

    UserStoryStats: {
      type: "object",
      properties: {
        _id: { type: "string" },
        userStoryTitle: { type: "string" },
        sprintId: { type: "string" },
        sprintTitle: { type: "string" },
        totalTasks: { type: "number" },
        completedTasks: { type: "number" },
        tasksInProgress: { type: "number" },
        tasksBlocked: { type: "number" },
      },
    },

    SprintStats: {
      type: "object",
      properties: {
        _id: { type: "string" },
        title: { type: "string" },
        order: { type: "number" },
        status: { type: "string" },
        projectId: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        totalUserStories: { type: "number" },
        totalTasks: { type: "number" },
        completedTasks: { type: "number" },
        completionPercentage: { type: "number" },
      },
    },

    ProjectStatsResponse: {
      type: "object",
      properties: {
        data: {
          type: "object",
          properties: {
            project: ref("ProjectWithStats"),
            stats: {
              type: "object",
              properties: {
                totalSprints: { type: "number" },
                totalUserStories: { type: "number" },
                totalTasks: { type: "number" },
                tasksByStatus: {
                  type: "array",
                  items: ref("TaskByStatus"),
                },
                validationsSummary: ref("ValidationSummary"),
                totalMeetings: { type: "number" },
                totalReportVersions: { type: "number" },
              },
            },
            sprints: {
              type: "array",
              items: ref("SprintStats"),
            },
            userStories: {
              type: "array",
              items: ref("UserStoryStats"),
            },
            recentMeetings: {
              type: "array",
              items: { type: "object" },
            },
            recentReportVersions: {
              type: "array",
              items: { type: "object" },
            },
            validations: {
              type: "array",
              items: { type: "object" },
            },
          },
        },
      },
    },

    SprintsStatsResponse: {
      type: "object",
      properties: {
        data: {
          type: "object",
          properties: {
            sprintsStats: {
              type: "array",
              items: ref("SprintStats"),
            },
            projects: {
              type: "array",
              items: ref("BasicProjectInfo"),
            },
          },
        },
      },
    },

    SprintDetails: {
      type: "object",
      properties: {
        _id: { type: "string" },
        title: { type: "string" },
        order: { type: "number" },
        status: { type: "string" },
        projectId: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
      },
    },

    TaskStatusCount: {
      type: "object",
      properties: {
        status: { type: "string" },
        count: { type: "number" },
      },
    },

    SprintDetailsResponse: {
      type: "object",
      properties: {
        data: {
          type: "object",
          properties: {
            sprint: ref("SprintDetails"),
            userStories: {
              type: "array",
              items: ref("UserStoryStats"),
            },
            tasksByStatus: {
              type: "array",
              items: ref("TaskStatusCount"),
            },
          },
        },
      },
    },

    ProjectsSummaryResponse: {
      type: "object",
      properties: {
        data: {
          type: "object",
          properties: {
            totalProjects: { type: "number" },
            activeSprints: { type: "number" },
            totalTasks: { type: "number" },
            completionRate: { type: "number" },
            pendingValidations: { type: "number" },
            upcomingMeetings: { type: "number" },
            recentReports: { type: "number" },
          },
        },
      },
    },

    ActiveProject: {
      type: "object",
      properties: {
        _id: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        state: { type: "string" },
        student: ref("ProjectMember"),
        companySupervisor: ref("ProjectMember"),
        academicSupervisor: ref("ProjectMember"),
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
        activeSprints: { type: "number" },
        totalSprints: { type: "number" },
        completionRate: { type: "number" },
      },
    },

    ActiveProjectsResponse: {
      type: "object",
      properties: {
        data: {
          type: "object",
          properties: {
            activeProjects: {
              type: "array",
              items: ref("ActiveProject"),
            },
            totalActiveProjects: { type: "number" },
          },
        },
      },
    },

    ErrorResponse: {
      type: "object",
      properties: {
        success: { type: "boolean" },
        message: { type: "string" },
        error: { type: "string" },
      },
    },
  },
}
