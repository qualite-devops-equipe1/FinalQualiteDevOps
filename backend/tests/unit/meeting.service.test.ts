import meetingService from "../../src/services/meeting.service"
import { Project } from "../../src/models/project"
import { Meeting } from "../../src/models/meeting"
import { UserStory } from "../../src/models/userStory"
import { Task } from "../../src/models/task"
import { ReportVersion } from "../../src/models/reportVersion"
import { RefModel } from "../../src/models/enums"
import errors from "../../src/util/errorsContants"
import { TscheduleMeetingSchema } from "../../src/schemas/meeting.schema"

jest.mock("../../src/models/project", () => ({ Project: { findOne: jest.fn() } }))
jest.mock("../../src/models/meeting", () => ({
  Meeting: { create: jest.fn(), findById: jest.fn() },
}))
jest.mock("../../src/models/userStory", () => ({ UserStory: { findById: jest.fn() } }))
jest.mock("../../src/models/task", () => ({ Task: { findById: jest.fn() } }))
jest.mock("../../src/models/reportVersion", () => ({
  ReportVersion: { findById: jest.fn() },
}))
jest.mock("../../src/models/user", () => ({ User: { findById: jest.fn() } }))
jest.mock("../../src/middlewares/roleGuard.middleware", () => ({ roleGuard: jest.fn() }))

const mock = (fn: unknown) => fn as jest.Mock

const dataWith = (refs: unknown[] = []) =>
  ({ projectId: "p1", refs }) as unknown as TscheduleMeetingSchema

describe("MeetingService.scheduleMeeting", () => {
  beforeEach(() => jest.resetAllMocks())

  it("refuse si le projet n'existe pas pour cet étudiant", async () => {
    mock(Project.findOne).mockResolvedValue(null)
    await expect(meetingService.scheduleMeeting(dataWith(), "u1")).rejects.toThrow(
      "Project not found",
    )
    expect(mock(Meeting.create)).not.toHaveBeenCalled()
  })

  it("refuse si la user story référencée n'existe pas", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: "p1" })
    mock(UserStory.findById).mockResolvedValue(null)
    const data = dataWith([{ referredToModel: RefModel.UserStory, referredToId: "us1" }])
    await expect(meetingService.scheduleMeeting(data, "u1")).rejects.toThrow(
      errors.VALIDATION.USER_STORY_NOT_FOUND.message,
    )
  })

  it("refuse si la tâche référencée n'existe pas", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: "p1" })
    mock(Task.findById).mockResolvedValue(null)
    const data = dataWith([{ referredToModel: RefModel.Task, referredToId: "t1" }])
    await expect(meetingService.scheduleMeeting(data, "u1")).rejects.toThrow(
      errors.VALIDATION.TASK_NOT_FOUND.message,
    )
  })

  it("refuse si la version de rapport référencée n'existe pas", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: "p1" })
    mock(ReportVersion.findById).mockResolvedValue(null)
    const data = dataWith([{ referredToModel: RefModel.ReportVersion, referredToId: "r1" }])
    await expect(meetingService.scheduleMeeting(data, "u1")).rejects.toThrow(
      errors.VALIDATION.REPORT_NOT_FOUND.message,
    )
  })

  it("crée la réunion avec l'organisateur quand tout est valide", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: "p1" })
    mock(Meeting.create).mockResolvedValue({ _id: "m1" })
    const data = dataWith()
    const result = await meetingService.scheduleMeeting(data, "u1")
    expect(mock(Meeting.create)).toHaveBeenCalledWith({ ...data, plannedBy: "u1" })
    expect(result).toEqual({ _id: "m1" })
  })
})

describe("MeetingService.getMeetingById", () => {
  beforeEach(() => jest.resetAllMocks())

  it("refuse si la réunion n'existe pas", async () => {
    mock(Meeting.findById).mockResolvedValue(null)
    await expect(meetingService.getMeetingById("m1", "u1")).rejects.toThrow(
      errors.VALIDATION.MEETING_NOT_FOUND.message,
    )
  })

  it("refuse si l'utilisateur n'est pas l'organisateur", async () => {
    mock(Meeting.findById).mockResolvedValue({ plannedBy: "autre" })
    await expect(meetingService.getMeetingById("m1", "u1")).rejects.toThrow(
      errors.AUTH.UNAUTHORIZED.message,
    )
  })

  it("renvoie la réunion à son organisateur", async () => {
    const meeting = { plannedBy: "u1" }
    mock(Meeting.findById).mockResolvedValue(meeting)
    await expect(meetingService.getMeetingById("m1", "u1")).resolves.toBe(meeting)
  })
})