import { createHash } from "crypto"
import { swaggerManager } from "../../src/swagger/swagger.manager"
import { projectsSwagger } from "../../src/swagger/modules/projects.swagger"
import { validationSwagger } from "../../src/swagger/modules/validation.swagger"
import { authSwagger } from "../../src/swagger/modules/auth.swagger"
import { sprintSwagger } from "../../src/swagger/modules/sprint.swagger"
import { tasksSwagger } from "../../src/swagger/modules/tasks.swagger"
import { taskHistorySwagger } from "../../src/swagger/modules/taskHistory.swagger"
import { htmlreportsSwagger } from "../../src/swagger/modules/htmlreports.swagger"
import { dashboardSwagger } from "../../src/swagger/modules/dashboard.swagger"
import { meetingSwagger } from "../../src/swagger/modules/meeting.swagger"
import { userStoriesSwagger } from "../../src/swagger/modules/userStories.swagger"
import { reportsSwagger } from "../../src/swagger/modules/report.swagger"

// Cette empreinte a été calculée sur la documentation Swagger AVANT sa factorisation
// (même enregistrement des modules que src/app.ts). Elle prouve que la factorisation
// n'a rien changé à la documentation publiée. Si la documentation est modifiée
// volontairement, recalculer l'empreinte et la remplacer ici.
const EMPREINTE_SPEC =
  "cc9f599703f5ddef338e6e99a1cb3eff85f3529b19411fa18311930e7f337148"

// Même ordre d'enregistrement que dans src/app.ts
swaggerManager.registerModule("Projects", projectsSwagger)
swaggerManager.registerModule("Validations", validationSwagger)
swaggerManager.registerModule("Authentication", authSwagger)
swaggerManager.registerModule("Sprints", sprintSwagger)
swaggerManager.registerModule("Tasks", tasksSwagger)
swaggerManager.registerModule("TaskHistory", taskHistorySwagger)
swaggerManager.registerModule("Rapports Html", htmlreportsSwagger)
swaggerManager.registerModule("Dashboard", dashboardSwagger)
swaggerManager.registerModule("Meetings", meetingSwagger)
swaggerManager.registerModule("User Stories", userStoriesSwagger)
swaggerManager.registerModule("Reports", reportsSwagger)

// Trie les clés pour que l'ordre d'écriture dans les modules n'influence pas l'empreinte
const sortKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sortKeys)
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, sortKeys((value as Record<string, unknown>)[key])]),
    )
  }
  return value
}

describe("documentation Swagger", () => {
  it("décrit les 38 chemins, 54 opérations et 62 schémas d'origine", () => {
    const spec = swaggerManager.getMergedSpec() as any

    expect(Object.keys(spec.paths)).toHaveLength(38)
    expect(
      Object.values<object>(spec.paths).reduce(
        (total, path) => total + Object.keys(path).length,
        0,
      ),
    ).toBe(54)
    expect(Object.keys(spec.components.schemas)).toHaveLength(62)
  })

  it("reste strictement identique à la documentation d'origine", () => {
    const spec = swaggerManager.getMergedSpec()
    const empreinte = createHash("sha256")
      .update(JSON.stringify(sortKeys(spec)))
      .digest("hex")

    expect(empreinte).toBe(EMPREINTE_SPEC)
  })
})
