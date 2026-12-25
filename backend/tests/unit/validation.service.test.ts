import validationService from "../../src/services/validation.service"
import { Validation } from "../../src/models/validation"
import { Task } from "../../src/models/task"
import { TcreateValidationSchema } from "../../src/schemas/validation.schema"

jest.mock("../../src/models/validation", () => ({
  Validation: {
    aggregate: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
  },
}))
jest.mock("../../src/models/task", () => ({ Task: { aggregate: jest.fn() } }))

const mock = (fn: unknown) => fn as jest.Mock

const TASK_ID = "507f1f77bcf86cd799439011"
const USER_ID = "507f1f77bcf86cd799439012"
const STORY_ID = "507f1f77bcf86cd799439013"
const SPRINT_ID = "507f1f77bcf86cd799439014"

describe("ValidationService.isAuthorizedForTaskValidation", () => {
  beforeEach(() => jest.resetAllMocks())

  it("renvoie vrai pour un encadrant dont le projet contient la tâche terminée", async () => {
    mock(Task.aggregate).mockResolvedValue([{ _id: TASK_ID }])
    await expect(
      validationService.isAuthorizedForTaskValidation(USER_ID, TASK_ID),
    ).resolves.toBe(true)
  })

  it("renvoie faux quand rien ne correspond (tâche non terminée ou autre encadrant)", async () => {
    mock(Task.aggregate).mockResolvedValue([])
    await expect(
      validationService.isAuthorizedForTaskValidation(USER_ID, TASK_ID),
    ).resolves.toBe(false)
  })
})

describe("ValidationService : lectures", () => {
  beforeEach(() => jest.resetAllMocks())

  it("getValidationsByUserStoryId renvoie le résultat de l'agrégation", async () => {
    const rows = [{ _id: "v1" }]
    mock(Validation.aggregate).mockResolvedValue(rows)
    await expect(validationService.getValidationsByUserStoryId(STORY_ID)).resolves.toBe(rows)
    expect(mock(Validation.aggregate)).toHaveBeenCalledTimes(1)
  })

  it("getValidationsBySprintId renvoie le résultat de l'agrégation", async () => {
    const rows = [{ _id: "v2" }]
    mock(Validation.aggregate).mockResolvedValue(rows)
    await expect(validationService.getValidationsBySprintId(SPRINT_ID)).resolves.toBe(rows)
    expect(mock(Validation.aggregate)).toHaveBeenCalledTimes(1)
  })

  it("getValidationsByTaskId cherche par identifiant de tâche", async () => {
    const rows = [{ _id: "v3" }]
    mock(Validation.find).mockResolvedValue(rows)
    await expect(validationService.getValidationsByTaskId(TASK_ID)).resolves.toBe(rows)
    expect(mock(Validation.find)).toHaveBeenCalledWith({ taskId: TASK_ID })
  })

  it("getValidationById renvoie la validation trouvée, ou null", async () => {
    mock(Validation.findById).mockResolvedValueOnce({ _id: "v4" }).mockResolvedValueOnce(null)
    await expect(validationService.getValidationById("v4")).resolves.toEqual({ _id: "v4" })
    await expect(validationService.getValidationById("absente")).resolves.toBeNull()
  })
})

describe("ValidationService.createValidation", () => {
  beforeEach(() => jest.resetAllMocks())

  it("enregistre la validation avec l'identifiant du validateur", async () => {
    const data = { taskId: TASK_ID, status: "VALIDATED" } as unknown as TcreateValidationSchema
    mock(Validation.create).mockResolvedValue({ _id: "v5" })
    await expect(validationService.createValidation(data, USER_ID)).resolves.toEqual({ _id: "v5" })
    expect(mock(Validation.create)).toHaveBeenCalledWith({ ...data, validatorId: USER_ID })
  })
})
