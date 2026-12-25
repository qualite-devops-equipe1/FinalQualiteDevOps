import {
  SwaggerOperation,
  SwaggerParameter,
  SwaggerRequestBody,
  SwaggerResponse,
  SwaggerSchema,
  SwaggerSecurity,
} from "./swagger.types"

// Briques communes aux descriptions Swagger : chaque module les appelle au lieu de
// recopier les mêmes structures (réponses, paramètres, corps de requête, sécurité).

export const bearerSecurity: SwaggerSecurity[] = [{ bearerAuth: [] }]

// Référence vers un schéma déclaré dans « components.schemas »
export const ref = (name: string): SwaggerSchema => ({
  $ref: `#/components/schemas/${name}`,
})

export const jsonContent = (schema: SwaggerSchema) => ({
  "application/json": { schema },
})

// Réponse sans corps (erreurs, 204…)
export const response = (description: string): SwaggerResponse => ({
  description,
})

// Réponse avec un corps JSON décrit par un schéma
export const jsonResponse = (
  description: string,
  schema: SwaggerSchema,
): SwaggerResponse => ({
  description,
  content: jsonContent(schema),
})

// Corps de requête JSON obligatoire
export const jsonBody = (schema: SwaggerSchema): SwaggerRequestBody => ({
  required: true,
  content: jsonContent(schema),
})

// Paramètre de chemin de type texte (identifiant)
export const pathParam = (
  name: string,
  description?: string,
): SwaggerParameter => ({
  name,
  in: "path",
  required: true,
  schema: { type: "string" },
  ...(description === undefined ? {} : { description }),
})

// Opération protégée par le jeton JWT (schéma « bearerAuth »)
export const securedOperation = (
  operation: Omit<SwaggerOperation, "security">,
): SwaggerOperation => ({
  ...operation,
  security: bearerSecurity,
})
