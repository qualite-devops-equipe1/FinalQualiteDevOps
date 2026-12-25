import { MeetingStatus, RefModel } from "../../models/enums"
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
  "401": response("Non autorisé"),
  "403": response("Accès refusé"),
  "404": response("Meeting non trouvé"),
}

export const meetingSwagger: SwaggerModule = {
  paths: {
    "/api/meetings": {
      post: securedOperation({
        tags: ["Meetings"],
        summary: "Créer un nouveau meeting",
        description: "Planifier / créer un meeting pour un projet.",
        requestBody: jsonBody(ref("CreateMeetingInput")),
        responses: {
          "201": jsonResponse(
            "Meeting créé avec succès",
            ref("MeetingResponse"),
          ),
          "400": response("Requête invalide"),
          "401": response("Non autorisé"),
          "403": response("Accès refusé"),
        },
      }),
      get: securedOperation({
        tags: ["Meetings"],
        summary: "Lister les meetings",
        description:
          "Récupère la liste des meetings accessibles pour l'utilisateur connecté.",
        responses: {
          "200": jsonResponse(
            "Liste des meetings",
            ref("MeetingsListResponse"),
          ),
          "401": response("Non autorisé"),
        },
      }),
    },
    "/api/meetings/{id}": {
      get: securedOperation({
        tags: ["Meetings"],
        summary: "Obtenir un meeting par ID",
        description: "Récupère un meeting spécifique par son identifiant.",
        parameters: [pathParam("id", "ID du meeting")],
        responses: {
          "200": jsonResponse("Meeting trouvé", ref("MeetingResponse")),
          ...erreurs_401_403_404,
        },
      }),
      delete: securedOperation({
        tags: ["Meetings"],
        summary: "Supprimer un meeting",
        description: "Supprime un meeting par son ID (étudiant uniquement).",
        parameters: [pathParam("id", "ID du meeting")],
        responses: {
          "200": jsonResponse("Meeting supprimé", ref("MeetingResponse")),
          ...erreurs_401_403_404,
        },
      }),
      patch: securedOperation({
        tags: ["Meetings"],
        summary: "Mettre à jour un meeting (étudiant)",
        description:
          "Met à jour les informations d'un meeting (utilisé par le rôle étudiant).",
        parameters: [pathParam("id", "ID du meeting")],
        requestBody: jsonBody(ref("UpdateMeetingInput")),
        responses: {
          "200": jsonResponse("Meeting mis à jour", ref("MeetingResponse")),
          "400": response("Requête invalide"),
          "401": response("Non autorisé"),
          "403": response("Accès refusé"),
          "404": response("Meeting non trouvé"),
        },
      }),
    },
    "/api/meetings/{id}/validate": {
      patch: securedOperation({
        tags: ["Meetings"],
        summary: "Valider un meeting (encadrant universitaire)",
        description:
          "Valide un meeting — réservé au rôle encadrant universitaire.",
        parameters: [pathParam("id", "ID du meeting à valider")],
        responses: {
          "200": jsonResponse("Meeting validé", ref("MeetingResponse")),
          ...erreurs_401_403_404,
        },
      }),
    },
  },
  definitions: {
    Reference: {
      type: "object",
      required: ["referredToId", "referredToModel"],
      properties: {
        referredToId: { type: "string", example: "60d0fe4f5311236168a109aa" },
        referredToModel: {
          type: "string",
          enum: Object.values(RefModel),
          example: Object.values(RefModel)[0],
        },
      },
    },
    Meeting: {
      type: "object",
      properties: {
        _id: { type: "string", example: "60d0fe4f5311236168a109bb" },
        projectId: { type: "string", example: "60d0fe4f5311236168a109cc" },
        title: { type: "string", example: "Réunion de planification" },
        plannedDate: {
          type: "string",
          format: "date-time",
          example: "2025-12-10T09:00:00Z",
        },
        status: {
          type: "string",
          enum: Object.values(MeetingStatus),
          example: Object.values(MeetingStatus)[0],
        },
        refs: {
          type: "array",
          items: ref("Reference"),
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
    CreateMeetingInput: {
      type: "object",
      required: ["projectId", "title", "plannedDate", "status"],
      properties: {
        projectId: { type: "string", example: "60d0fe4f5311236168a109cc" },
        title: { type: "string", example: "Réunion de planification" },
        plannedDate: {
          type: "string",
          format: "date-time",
          example: "2025-10-10T09:00:00Z",
        },
        status: {
          type: "string",
          enum: Object.values(MeetingStatus),
          example: Object.values(MeetingStatus)[0],
        },
        refs: {
          type: "array",
          items: ref("Reference"),
        },
      },
    },
    UpdateMeetingInput: {
      type: "object",
      properties: {
        projectId: { type: "string", example: "60d0fe4f5311236168a109cc" },
        title: { type: "string", example: "Titre mis à jour" },
        plannedDate: {
          type: "string",
          format: "date-time",
          example: "2025-10-11T09:00:00Z",
        },
        status: {
          type: "string",
          enum: Object.values(MeetingStatus),
          example: Object.values(MeetingStatus)[0],
        },
        refs: {
          type: "array",
          items: ref("Reference"),
        },
      },
    },
    MeetingResponse: {
      type: "object",
      properties: {
        data: ref("Meeting"),
      },
    },
    MeetingsListResponse: {
      type: "object",
      properties: {
        data: {
          type: "array",
          items: ref("Meeting"),
        },
      },
    },
  },
}
