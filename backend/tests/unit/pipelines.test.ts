import { Types } from "mongoose"
import taskService from "../../src/services/task.service"
import userStoryService from "../../src/services/userStory.service"
import sprintService from "../../src/services/sprint.service"
import validationService from "../../src/services/validation.service"
import { Task } from "../../src/models/task"
import { UserStory } from "../../src/models/userStory"
import { Sprint } from "../../src/models/sprint"
import { Validation } from "../../src/models/validation"

// Tests de caractérisation : ils figent la forme exacte des requêtes d'agrégation
// envoyées à MongoDB, pour pouvoir factoriser leur construction sans rien changer.

jest.mock("../../src/models/task", () => ({ Task: { aggregate: jest.fn() } }))
jest.mock("../../src/models/userStory", () => ({ UserStory: { aggregate: jest.fn() } }))
jest.mock("../../src/models/sprint", () => ({ Sprint: { aggregate: jest.fn() } }))
jest.mock("../../src/models/validation", () => ({ Validation: { aggregate: jest.fn() } }))
jest.mock("../../src/models/user", () => ({ User: {} }))
jest.mock("../../src/models/taskHistory", () => ({ TaskHistory: {} }))
jest.mock("../../src/services/taskHistory.service", () => ({
  __esModule: true,
  default: {},
}))

const mock = (fn: unknown) => fn as jest.Mock

const USER = "507f1f77bcf86cd799439011"
const ID = "507f1f77bcf86cd799439012"
const oid = (id: string) => new Types.ObjectId(id)

const lookup = (from: string, localField: string, as: string) => ({
  $lookup: { from, localField, foreignField: "_id", as },
})
const unwind = (as: string) => ({ $unwind: `$${as}` })

const memberMatch = {
  $match: {
    $or: [
      { "project.student": oid(USER) },
      { "project.companySupervisor": oid(USER) },
      { "project.academicSupervisor": oid(USER) },
    ],
  },
}
const supervisorMatch = {
  $match: {
    $or: [
      { "project.companySupervisor": oid(USER) },
      { "project.academicSupervisor": oid(USER) },
    ],
  },
}
const onlyId = { $project: { _id: 1 } }

const sentPipeline = (model: unknown) => mock(model).mock.calls[0][0]

describe("Requêtes d'autorisation envoyées à MongoDB", () => {
  beforeEach(() => {
    jest.resetAllMocks()
    mock(Task.aggregate).mockResolvedValue([])
    mock(UserStory.aggregate).mockResolvedValue([])
    mock(Sprint.aggregate).mockResolvedValue([])
    mock(Validation.aggregate).mockResolvedValue([])
  })

  it("task.isAuthorizedForTask : tâche, user story, sprint, projet, membre", async () => {
    await taskService.isAuthorizedForTask(USER, ID)
    expect(sentPipeline(Task.aggregate)).toEqual([
      { $match: { _id: oid(ID) } },
      lookup("userstories", "userStoryId", "userStory"),
      unwind("userStory"),
      lookup("sprints", "userStory.sprintId", "sprint"),
      unwind("sprint"),
      lookup("projects", "sprint.projectId", "project"),
      unwind("project"),
      memberMatch,
      onlyId,
    ])
  })

  it("task.isAuthorizedForTaskCreation : user story, sprint, projet, membre", async () => {
    await taskService.isAuthorizedForTaskCreation(USER, ID)
    expect(sentPipeline(UserStory.aggregate)).toEqual([
      { $match: { _id: oid(ID) } },
      lookup("sprints", "sprintId", "sprint"),
      unwind("sprint"),
      lookup("projects", "sprint.projectId", "project"),
      unwind("project"),
      memberMatch,
      onlyId,
    ])
  })

  it("userStory.isAuthorizedForUserStory : même requête que la création de tâche", async () => {
    await userStoryService.isAuthorizedForUserStory(USER, ID)
    expect(sentPipeline(UserStory.aggregate)).toEqual([
      { $match: { _id: oid(ID) } },
      lookup("sprints", "sprintId", "sprint"),
      unwind("sprint"),
      lookup("projects", "sprint.projectId", "project"),
      unwind("project"),
      memberMatch,
      onlyId,
    ])
  })

  it("userStory.isAuthorizedForSprint : sprint, projet, membre", async () => {
    await userStoryService.isAuthorizedForSprint(USER, ID)
    expect(sentPipeline(Sprint.aggregate)).toEqual([
      { $match: { _id: oid(ID) } },
      lookup("projects", "projectId", "project"),
      unwind("project"),
      memberMatch,
      onlyId,
    ])
  })

  it("sprint.isAuthorizedForSprint : sprint, projet, membre", async () => {
    await sprintService.isAuthorizedForSprint(USER, ID)
    expect(sentPipeline(Sprint.aggregate)).toEqual([
      { $match: { _id: oid(ID) } },
      lookup("projects", "projectId", "project"),
      unwind("project"),
      memberMatch,
      onlyId,
    ])
  })

  it("validation.isAuthorizedForTaskValidation : tâche terminée, encadrants seulement", async () => {
    await validationService.isAuthorizedForTaskValidation(USER, ID)
    expect(sentPipeline(Task.aggregate)).toEqual([
      { $match: { _id: oid(ID), status: "DONE" } },
      lookup("userstories", "userStoryId", "userStory"),
      unwind("userStory"),
      lookup("sprints", "userStory.sprintId", "sprint"),
      unwind("sprint"),
      lookup("projects", "sprint.projectId", "project"),
      unwind("project"),
      supervisorMatch,
      onlyId,
    ])
  })

  it("validation.getValidationsByUserStoryId : validations d'une user story", async () => {
    await validationService.getValidationsByUserStoryId(ID)
    expect(sentPipeline(Validation.aggregate)).toEqual([
      lookup("tasks", "taskId", "task"),
      unwind("task"),
      { $match: { "task.userStoryId": oid(ID) } },
    ])
  })

  it("validation.getValidationsBySprintId : validations d'un sprint", async () => {
    await validationService.getValidationsBySprintId(ID)
    expect(sentPipeline(Validation.aggregate)).toEqual([
      lookup("tasks", "taskId", "task"),
      unwind("task"),
      lookup("userstories", "task.userStoryId", "userStory"),
      unwind("userStory"),
      { $match: { "userStory.sprintId": oid(ID) } },
    ])
  })
})
