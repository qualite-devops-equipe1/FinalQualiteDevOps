import taskHistoryService from "../../src/services/taskHistory.service"
import taskService from "../../src/services/task.service"
import { TaskHistory } from "../../src/models/taskHistory"
import { Task } from "../../src/models/task"
import { User } from "../../src/models/user"
import errors from "../../src/util/errorsContants"

jest.mock("../../src/models/taskHistory", () => ({
  TaskHistory: { create: jest.fn(), findById: jest.fn(), find: jest.fn() },
}))
jest.mock("../../src/models/task", () => ({ Task: { exists: jest.fn() } }))
jest.mock("../../src/models/user", () => ({ User: { exists: jest.fn() } }))
jest.mock("../../src/services/task.service", () => ({
  __esModule: true,
  default: { isAuthorizedForTask: jest.fn() },
}))

const mock = (fn: unknown) => fn as jest.Mock

const TASK_ID = "507f1f77bcf86cd799439011"
const USER_ID = "507f1f77bcf86cd799439012"

const expectHttpError = (
  promise: Promise<unknown>,
  statusCode: number,
  error: { message: string },
) =>
  expect(promise).rejects.toMatchObject({ statusCode, message: error.message })

describe("TaskHistoryService.createHistory", () => {
  beforeEach(() => {
    jest.resetAllMocks()
    mock(Task.exists).mockResolvedValue({ _id: TASK_ID })
    mock(User.exists).mockResolvedValue({ _id: USER_ID })
  })

  it("refuse (404) si la tâche n'existe pas", async () => {
    mock(Task.exists).mockResolvedValue(null)
    await expectHttpError(
      taskHistoryService.createHistory(TASK_ID, "TODO", "DONE", USER_ID),
      404,
      errors.TASK.NOT_FOUND,
    )
  })

  it("refuse (404) si l'utilisateur n'existe pas", async () => {
    mock(User.exists).mockResolvedValue(null)
    await expectHttpError(
      taskHistoryService.createHistory(TASK_ID, "TODO", "DONE", USER_ID),
      404,
      errors.AUTH.USER_NOT_FOUND,
    )
  })

  it("refuse (400) si le statut ne change pas", async () => {
    await expectHttpError(
      taskHistoryService.createHistory(TASK_ID, "DONE", "DONE", USER_ID),
      400,
      errors.TASK.STATUS_ALREADY_SET,
    )
    expect(mock(TaskHistory.create)).not.toHaveBeenCalled()
  })

  it("enregistre le changement avec la raison par défaut", async () => {
    mock(TaskHistory.create).mockResolvedValue({ _id: "h1" })
    await expect(
      taskHistoryService.createHistory(TASK_ID, "TODO", "DONE", USER_ID),
    ).resolves.toEqual({ _id: "h1" })
    expect(mock(TaskHistory.create)).toHaveBeenCalledWith({
      taskId: TASK_ID,
      fromStatus: "TODO",
      toStatus: "DONE",
      changedBy: USER_ID,
      reason: "Status changed from TODO to DONE",
    })
  })

  it("utilise la raison fournie quand il y en a une", async () => {
    mock(TaskHistory.create).mockResolvedValue({ _id: "h2" })
    await taskHistoryService.createHistory(
      TASK_ID,
      "TODO",
      "STANDBY",
      USER_ID,
      "Attente client",
    )
    expect(mock(TaskHistory.create)).toHaveBeenCalledWith(
      expect.objectContaining({ reason: "Attente client" }),
    )
  })
})

describe("TaskHistoryService.getHistoryById", () => {
  beforeEach(() => jest.resetAllMocks())

  const found = () => {
    const history = { _id: "h1", taskId: TASK_ID, populate: jest.fn() }
    history.populate.mockResolvedValue(history)
    mock(TaskHistory.findById).mockResolvedValue(history)
    return history
  }

  it("refuse (404) si l'historique n'existe pas", async () => {
    mock(TaskHistory.findById).mockResolvedValue(null)
    await expectHttpError(
      taskHistoryService.getHistoryById(USER_ID, "h1"),
      404,
      errors.TASK.HISTORY_NOT_FOUND,
    )
  })

  it("refuse (403) si l'utilisateur n'a pas accès à la tâche", async () => {
    const history = found()
    mock(taskService.isAuthorizedForTask).mockResolvedValue(false)
    await expectHttpError(
      taskHistoryService.getHistoryById(USER_ID, "h1"),
      403,
      errors.AUTH.UNAUTHORIZED,
    )
    expect(history.populate).not.toHaveBeenCalled()
  })

  it("renvoie l'historique à un membre du projet", async () => {
    const history = found()
    mock(taskService.isAuthorizedForTask).mockResolvedValue(true)
    await expect(
      taskHistoryService.getHistoryById(USER_ID, "h1"),
    ).resolves.toBe(history)
    expect(mock(taskService.isAuthorizedForTask)).toHaveBeenCalledWith(
      USER_ID,
      TASK_ID,
    )
  })
})

describe("TaskHistoryService.getHistoryByTask", () => {
  beforeEach(() => jest.resetAllMocks())

  it("refuse (403) si l'utilisateur n'a pas accès à la tâche", async () => {
    mock(taskService.isAuthorizedForTask).mockResolvedValue(false)
    await expectHttpError(
      taskHistoryService.getHistoryByTask(USER_ID, TASK_ID),
      403,
      errors.AUTH.UNAUTHORIZED,
    )
    expect(mock(TaskHistory.find)).not.toHaveBeenCalled()
  })

  it("renvoie l'historique de la tâche, le plus récent d'abord", async () => {
    const entries = [{ _id: "h2" }, { _id: "h1" }]
    mock(taskService.isAuthorizedForTask).mockResolvedValue(true)
    const lastPopulate = jest.fn().mockResolvedValue(entries)
    const sort = jest.fn().mockReturnValue({
      populate: jest.fn().mockReturnValue({ populate: lastPopulate }),
    })
    mock(TaskHistory.find).mockReturnValue({ sort })

    await expect(
      taskHistoryService.getHistoryByTask(USER_ID, TASK_ID),
    ).resolves.toBe(entries)
    expect(mock(TaskHistory.find)).toHaveBeenCalledWith({ taskId: TASK_ID })
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 })
  })
})
