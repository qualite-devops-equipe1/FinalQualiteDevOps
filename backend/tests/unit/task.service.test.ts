import taskService from "../../src/services/task.service"
import { Task } from "../../src/models/task"
import { UserStory } from "../../src/models/userStory"
import { User } from "../../src/models/user"
import { TaskStatus } from "../../src/models/enums"
import userStoryService from "../../src/services/userStory.service"
import taskHistoryService from "../../src/services/taskHistory.service"
import errors from "../../src/util/errorsContants"

jest.mock("../../src/models/task", () => ({
  Task: {
    aggregate: jest.fn(),
    findById: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}))
jest.mock("../../src/models/userStory", () => ({
  UserStory: { aggregate: jest.fn(), exists: jest.fn() },
}))
jest.mock("../../src/models/user", () => ({ User: { exists: jest.fn() } }))
jest.mock("../../src/models/taskHistory", () => ({ TaskHistory: {} }))
jest.mock("../../src/services/userStory.service", () => ({
  __esModule: true,
  default: { isAuthorizedForUserStory: jest.fn() },
}))
jest.mock("../../src/services/taskHistory.service", () => ({
  __esModule: true,
  default: { createHistory: jest.fn() },
}))

const mock = (fn: unknown) => fn as jest.Mock

// Identifiants valides pour mongoose (24 caractères hexadécimaux)
const TASK_ID = "507f1f77bcf86cd799439011"
const USER_ID = "507f1f77bcf86cd799439012"
const STORY_ID = "507f1f77bcf86cd799439013"

// Simule Model.findById(...).populate(...).populate(...)
const populated = (value: unknown) => ({
  populate: jest.fn().mockReturnValue({
    populate: jest.fn().mockResolvedValue(value),
  }),
})

// Vérifie le code HTTP et le message d'une HttpError
const expectHttpError = (
  promise: Promise<unknown>,
  statusCode: number,
  error: { message: string },
) => expect(promise).rejects.toMatchObject({ statusCode, message: error.message })

// Remplace la vérification d'autorisation par une réponse imposée
const authorizeTask = (value: boolean) =>
  jest.spyOn(taskService, "isAuthorizedForTask").mockResolvedValue(value)

describe("TaskService : autorisations", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("isAuthorizedForTask : vrai quand la requête trouve la tâche", async () => {
    mock(Task.aggregate).mockResolvedValue([{ _id: TASK_ID }])
    await expect(taskService.isAuthorizedForTask(USER_ID, TASK_ID)).resolves.toBe(true)
  })

  it("isAuthorizedForTask : faux quand la requête ne trouve rien", async () => {
    mock(Task.aggregate).mockResolvedValue([])
    await expect(taskService.isAuthorizedForTask(USER_ID, TASK_ID)).resolves.toBe(false)
  })

  it("isAuthorizedForTaskCreation : vrai quand la user story est accessible", async () => {
    mock(UserStory.aggregate).mockResolvedValue([{ _id: STORY_ID }])
    await expect(
      taskService.isAuthorizedForTaskCreation(USER_ID, STORY_ID),
    ).resolves.toBe(true)
  })

  it("isAuthorizedForTaskCreation : faux quand rien n'est trouvé", async () => {
    mock(UserStory.aggregate).mockResolvedValue([])
    await expect(
      taskService.isAuthorizedForTaskCreation(USER_ID, STORY_ID),
    ).resolves.toBe(false)
  })
})

describe("TaskService : existence", () => {
  beforeEach(() => jest.resetAllMocks())

  it("userStoryExists renvoie le résultat de la recherche", async () => {
    mock(UserStory.exists).mockResolvedValue({ _id: STORY_ID })
    await expect(taskService.userStoryExists(STORY_ID)).resolves.toEqual({ _id: STORY_ID })
    expect(mock(UserStory.exists)).toHaveBeenCalledWith({ _id: STORY_ID })
  })

  it("userExists renvoie null quand l'utilisateur n'existe pas", async () => {
    mock(User.exists).mockResolvedValue(null)
    await expect(taskService.userExists(USER_ID)).resolves.toBeNull()
  })
})

describe("TaskService.createTask", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  const data = { title: "T", description: "D", userStoryId: STORY_ID, estimatedHours: 3 }

  it("refuse (403) si l'utilisateur n'a pas accès au projet", async () => {
    jest.spyOn(taskService, "isAuthorizedForTaskCreation").mockResolvedValue(false)
    await expectHttpError(
      taskService.createTask(USER_ID, data),
      403,
      errors.AUTH.FORBIDDEN_PROJECT_ACCESS,
    )
    expect(mock(Task.create)).not.toHaveBeenCalled()
  })

  it("refuse (404) si l'utilisateur assigné n'existe pas", async () => {
    jest.spyOn(taskService, "isAuthorizedForTaskCreation").mockResolvedValue(true)
    mock(User.exists).mockResolvedValue(null)
    await expectHttpError(
      taskService.createTask(USER_ID, { ...data, assignedId: USER_ID }),
      404,
      errors.TASK.ASSIGNED_USER_NOT_FOUND,
    )
    expect(mock(Task.create)).not.toHaveBeenCalled()
  })

  it("ne vérifie pas l'utilisateur assigné quand il n'y en a pas", async () => {
    jest.spyOn(taskService, "isAuthorizedForTaskCreation").mockResolvedValue(true)
    mock(Task.create).mockResolvedValue({ _id: TASK_ID })
    mock(Task.findById).mockReturnValue(populated({ _id: TASK_ID }))
    await taskService.createTask(USER_ID, data)
    expect(mock(User.exists)).not.toHaveBeenCalled()
    expect(mock(Task.create)).toHaveBeenCalledTimes(1)
  })

  it("crée la tâche et renvoie sa version complète", async () => {
    jest.spyOn(taskService, "isAuthorizedForTaskCreation").mockResolvedValue(true)
    mock(User.exists).mockResolvedValue({ _id: USER_ID })
    mock(Task.create).mockResolvedValue({ _id: TASK_ID })
    const full = { _id: TASK_ID, title: "T" }
    mock(Task.findById).mockReturnValue(populated(full))
    const result = await taskService.createTask(USER_ID, { ...data, assignedId: USER_ID })
    expect(mock(Task.create)).toHaveBeenCalledWith({
      title: "T",
      description: "D",
      userStoryId: STORY_ID,
      estimatedHours: 3,
      assignedId: USER_ID,
    })
    expect(result).toBe(full)
  })
})

describe("TaskService.getTaskById", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (404) si la tâche n'existe pas", async () => {
    mock(Task.findById).mockReturnValue(populated(null))
    await expectHttpError(taskService.getTaskById(USER_ID, TASK_ID), 404, errors.TASK.NOT_FOUND)
  })

  it("refuse (403) si l'utilisateur n'est pas autorisé", async () => {
    mock(Task.findById).mockReturnValue(populated({ _id: TASK_ID }))
    authorizeTask(false)
    await expectHttpError(
      taskService.getTaskById(USER_ID, TASK_ID),
      403,
      errors.AUTH.UNAUTHORIZED,
    )
  })

  it("renvoie la tâche à un utilisateur autorisé", async () => {
    const task = { _id: TASK_ID }
    mock(Task.findById).mockReturnValue(populated(task))
    authorizeTask(true)
    await expect(taskService.getTaskById(USER_ID, TASK_ID)).resolves.toBe(task)
  })
})

describe("TaskService.getTasksByUserStory", () => {
  beforeEach(() => jest.resetAllMocks())

  it("renvoie null si la user story n'existe pas", async () => {
    mock(UserStory.exists).mockResolvedValue(null)
    await expect(taskService.getTasksByUserStory(USER_ID, STORY_ID)).resolves.toBeNull()
  })

  it("renvoie false si l'utilisateur n'est pas autorisé", async () => {
    mock(UserStory.exists).mockResolvedValue({ _id: STORY_ID })
    mock(userStoryService.isAuthorizedForUserStory).mockResolvedValue(false)
    await expect(taskService.getTasksByUserStory(USER_ID, STORY_ID)).resolves.toBe(false)
    expect(mock(Task.find)).not.toHaveBeenCalled()
  })

  it("renvoie les tâches de la user story à un utilisateur autorisé", async () => {
    const tasks = [{ _id: TASK_ID }]
    mock(UserStory.exists).mockResolvedValue({ _id: STORY_ID })
    mock(userStoryService.isAuthorizedForUserStory).mockResolvedValue(true)
    mock(Task.find).mockReturnValue(populated(tasks))
    await expect(taskService.getTasksByUserStory(USER_ID, STORY_ID)).resolves.toBe(tasks)
    expect(mock(Task.find)).toHaveBeenCalledWith({ userStoryId: STORY_ID })
  })
})

describe("TaskService.updateTask", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (404) si la tâche n'existe pas", async () => {
    mock(Task.findById).mockResolvedValue(null)
    await expectHttpError(
      taskService.updateTask(USER_ID, TASK_ID, {}),
      404,
      errors.TASK.NOT_FOUND,
    )
  })

  it("refuse (403) si l'utilisateur n'est pas autorisé", async () => {
    mock(Task.findById).mockResolvedValue({ _id: TASK_ID })
    authorizeTask(false)
    await expectHttpError(
      taskService.updateTask(USER_ID, TASK_ID, {}),
      403,
      errors.AUTH.UNAUTHORIZED,
    )
  })

  it("refuse (400) de modifier le statut par cette route", async () => {
    mock(Task.findById).mockResolvedValue({ _id: TASK_ID })
    authorizeTask(true)
    await expectHttpError(
      taskService.updateTask(USER_ID, TASK_ID, { status: TaskStatus.DONE }),
      400,
      errors.TASK.STATUS_CANNOT_BE_UPDATED,
    )
    expect(mock(Task.findByIdAndUpdate)).not.toHaveBeenCalled()
  })

  it("ne transmet que les champs autorisés", async () => {
    mock(Task.findById).mockResolvedValue({ _id: TASK_ID })
    authorizeTask(true)
    mock(Task.findByIdAndUpdate).mockReturnValue(populated({ _id: TASK_ID }))
    await taskService.updateTask(USER_ID, TASK_ID, {
      title: "Nouveau",
      assignedId: USER_ID,
      userStoryId: "interdit",
    })
    expect(mock(Task.findByIdAndUpdate)).toHaveBeenCalledWith(
      TASK_ID,
      { title: "Nouveau", assignedId: USER_ID },
      { new: true, runValidators: true },
    )
  })

  it("renvoie la tâche mise à jour", async () => {
    const updated = { _id: TASK_ID, title: "Nouveau" }
    mock(Task.findById).mockResolvedValue({ _id: TASK_ID })
    authorizeTask(true)
    mock(Task.findByIdAndUpdate).mockReturnValue(populated(updated))
    await expect(
      taskService.updateTask(USER_ID, TASK_ID, { title: "Nouveau" }),
    ).resolves.toBe(updated)
  })
})

describe("TaskService.updateStatus", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  const newTask = () => ({
    status: TaskStatus.TO_DO as string,
    save: jest.fn().mockResolvedValue(undefined),
  })

  it("refuse (404) si la tâche n'existe pas", async () => {
    mock(Task.findById).mockResolvedValue(null)
    await expectHttpError(
      taskService.updateStatus(USER_ID, TASK_ID, TaskStatus.DONE),
      404,
      errors.TASK.NOT_FOUND,
    )
  })

  it("refuse (403) si l'utilisateur n'est pas autorisé", async () => {
    mock(Task.findById).mockResolvedValue(newTask())
    authorizeTask(false)
    await expectHttpError(
      taskService.updateStatus(USER_ID, TASK_ID, TaskStatus.DONE),
      403,
      errors.AUTH.UNAUTHORIZED,
    )
  })

  it("refuse (400) si le statut demandé est déjà celui de la tâche", async () => {
    mock(Task.findById).mockResolvedValue(newTask())
    authorizeTask(true)
    await expectHttpError(
      taskService.updateStatus(USER_ID, TASK_ID, TaskStatus.TO_DO),
      400,
      errors.TASK.STATUS_ALREADY_SET,
    )
  })

  it("change le statut et note l'historique avec la raison par défaut", async () => {
    const task = newTask()
    const final = { _id: TASK_ID }
    mock(Task.findById).mockResolvedValueOnce(task).mockReturnValueOnce(populated(final))
    authorizeTask(true)
    const result = await taskService.updateStatus(USER_ID, TASK_ID, TaskStatus.IN_PROGRESS)
    expect(task.status).toBe(TaskStatus.IN_PROGRESS)
    expect(task.save).toHaveBeenCalledTimes(1)
    expect(mock(taskHistoryService.createHistory)).toHaveBeenCalledWith(
      TASK_ID,
      TaskStatus.TO_DO,
      TaskStatus.IN_PROGRESS,
      USER_ID,
      `Status changed from ${TaskStatus.TO_DO} to ${TaskStatus.IN_PROGRESS}`,
    )
    expect(result).toBe(final)
  })

  it("utilise la raison fournie par l'utilisateur dans l'historique", async () => {
    mock(Task.findById).mockResolvedValueOnce(newTask()).mockReturnValueOnce(populated({}))
    authorizeTask(true)
    await taskService.updateStatus(USER_ID, TASK_ID, TaskStatus.STANDBY, "En attente du client")
    expect(mock(taskHistoryService.createHistory)).toHaveBeenCalledWith(
      TASK_ID,
      TaskStatus.TO_DO,
      TaskStatus.STANDBY,
      USER_ID,
      "En attente du client",
    )
  })
})

describe("TaskService.deleteTask", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (404) si la tâche n'existe pas", async () => {
    mock(Task.findById).mockResolvedValue(null)
    await expectHttpError(taskService.deleteTask(USER_ID, TASK_ID), 404, errors.TASK.NOT_FOUND)
  })

  it("refuse (403) si l'utilisateur n'est pas autorisé", async () => {
    mock(Task.findById).mockResolvedValue({ status: TaskStatus.TO_DO })
    authorizeTask(false)
    await expectHttpError(
      taskService.deleteTask(USER_ID, TASK_ID),
      403,
      errors.AUTH.UNAUTHORIZED,
    )
  })

  it("refuse (400) de supprimer une tâche terminée", async () => {
    mock(Task.findById).mockResolvedValue({ status: TaskStatus.DONE })
    authorizeTask(true)
    await expectHttpError(
      taskService.deleteTask(USER_ID, TASK_ID),
      400,
      errors.TASK.TASK_ALREADY_COMPLETED,
    )
    expect(mock(Task.findByIdAndDelete)).not.toHaveBeenCalled()
  })

  it("supprime une tâche non terminée", async () => {
    mock(Task.findById).mockResolvedValue({ status: TaskStatus.IN_PROGRESS })
    authorizeTask(true)
    mock(Task.findByIdAndDelete).mockResolvedValue(undefined)
    await taskService.deleteTask(USER_ID, TASK_ID)
    expect(mock(Task.findByIdAndDelete)).toHaveBeenCalledWith(TASK_ID)
  })
})