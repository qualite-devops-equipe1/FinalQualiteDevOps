import sprintService from "../../src/services/sprint.service"
import { Sprint } from "../../src/models/sprint"

jest.mock("../../src/models/sprint", () => ({
  Sprint: { aggregate: jest.fn(), find: jest.fn() },
}))

const mock = (fn: unknown) => fn as jest.Mock

// Identifiants valides pour mongoose (24 caractères hexadécimaux)
const SPRINT_ID = "507f1f77bcf86cd799439011"
const USER_ID = "507f1f77bcf86cd799439012"
const PROJECT_ID = "507f1f77bcf86cd799439013"

describe("SprintService.isAuthorizedForSprint", () => {
  beforeEach(() => jest.resetAllMocks())

  it("renvoie vrai quand la requête trouve le sprint pour cet utilisateur", async () => {
    mock(Sprint.aggregate).mockResolvedValue([{ _id: SPRINT_ID }])
    await expect(sprintService.isAuthorizedForSprint(USER_ID, SPRINT_ID)).resolves.toBe(true)
  })

  it("renvoie faux quand aucun sprint ne correspond", async () => {
    mock(Sprint.aggregate).mockResolvedValue([])
    await expect(sprintService.isAuthorizedForSprint(USER_ID, SPRINT_ID)).resolves.toBe(false)
  })
})

describe("SprintService.getSprintsByProject", () => {
  beforeEach(() => jest.resetAllMocks())

  it("cherche les sprints du projet, triés par ordre croissant", async () => {
    const sprints = [{ order: 1 }, { order: 2 }]
    const sort = jest.fn().mockResolvedValue(sprints)
    const populate = jest.fn().mockReturnValue({ sort })
    mock(Sprint.find).mockReturnValue({ populate })

    await expect(sprintService.getSprintsByProject(PROJECT_ID)).resolves.toBe(sprints)
    expect(mock(Sprint.find)).toHaveBeenCalledWith({ projectId: PROJECT_ID })
    expect(populate).toHaveBeenCalledWith("projectId", "title description")
    expect(sort).toHaveBeenCalledWith({ order: 1 })
  })
})
