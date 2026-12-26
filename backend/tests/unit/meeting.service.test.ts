import meetingService from "../../src/services/meeting.service"
import { Project } from "../../src/models/project"
import { Meeting } from "../../src/models/meeting"
import { UserStory } from "../../src/models/userStory"
import { Task } from "../../src/models/task"
import { ReportVersion } from "../../src/models/reportVersion"
import { User } from "../../src/models/user"
import { RefModel, UserRole } from "../../src/models/enums"
import errors from "../../src/util/errorsContants"
import { TscheduleMeetingSchema } from "../../src/schemas/meeting.schema"

jest.mock("../../src/models/project", () => ({
  Project: { findOne: jest.fn(), find: jest.fn(), findById: jest.fn() },
}))
jest.mock("../../src/models/meeting", () => ({
  Meeting: {
    create: jest.fn(),
    findById: jest.fn(),
    find: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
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

// Simule Model.find(...).select("_id")
const selectable = (value: unknown) => ({
  select: jest.fn().mockResolvedValue(value),
})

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

  it("accepte plusieurs références de types différents quand toutes existent", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: "p1" })
    mock(UserStory.findById).mockResolvedValue({ _id: "us1" })
    mock(Task.findById).mockResolvedValue({ _id: "t1" })
    mock(ReportVersion.findById).mockResolvedValue({ _id: "r1" })
    mock(Meeting.create).mockResolvedValue({ _id: "m1" })
    const data = dataWith([
      { referredToModel: RefModel.UserStory, referredToId: "us1" },
      { referredToModel: RefModel.Task, referredToId: "t1" },
      { referredToModel: RefModel.ReportVersion, referredToId: "r1" },
    ])
    await expect(meetingService.scheduleMeeting(data, "u1")).resolves.toEqual({ _id: "m1" })
    expect(mock(UserStory.findById)).toHaveBeenCalledWith("us1")
    expect(mock(Task.findById)).toHaveBeenCalledWith("t1")
    expect(mock(ReportVersion.findById)).toHaveBeenCalledWith("r1")
  })

  it("ne crée rien si une seule des références est introuvable", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: "p1" })
    mock(UserStory.findById).mockResolvedValue({ _id: "us1" })
    mock(Task.findById).mockResolvedValue(null)
    const data = dataWith([
      { referredToModel: RefModel.UserStory, referredToId: "us1" },
      { referredToModel: RefModel.Task, referredToId: "t1" },
    ])
    await expect(meetingService.scheduleMeeting(data, "u1")).rejects.toThrow(
      errors.VALIDATION.TASK_NOT_FOUND.message,
    )
    expect(mock(Meeting.create)).not.toHaveBeenCalled()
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

describe("MeetingService.getAllMeetings", () => {
  beforeEach(() => jest.resetAllMocks())

  const withMeetings = (meetings: unknown[]) =>
    mock(Meeting.find).mockReturnValue({ sort: jest.fn().mockResolvedValue(meetings) })

  it("refuse si l'utilisateur n'existe pas", async () => {
    mock(User.findById).mockResolvedValue(null)
    await expect(meetingService.getAllMeetings("u1")).rejects.toThrow(
      errors.AUTH.UNAUTHORIZED.message,
    )
  })

  it("renvoie une liste vide pour un étudiant sans projet", async () => {
    mock(User.findById).mockResolvedValue({ role: UserRole.ETUDIANT })
    mock(Project.findOne).mockReturnValue(selectable(null))
    await expect(meetingService.getAllMeetings("u1")).resolves.toEqual([])
    expect(mock(Meeting.find)).not.toHaveBeenCalled()
  })

  it("renvoie les réunions du projet d'un étudiant", async () => {
    mock(User.findById).mockResolvedValue({ role: UserRole.ETUDIANT })
    mock(Project.findOne).mockReturnValue(selectable({ _id: "p1" }))
    withMeetings([{ toObject: () => ({ id: "m1" }) }])
    await expect(meetingService.getAllMeetings("u1")).resolves.toEqual([{ id: "m1" }])
    expect(mock(Meeting.find)).toHaveBeenCalledWith({ projectId: { $in: ["p1"] } })
  })

  it("cherche les projets suivis par un encadrant universitaire", async () => {
    mock(User.findById).mockResolvedValue({ role: UserRole.ENCADRANT_UNIVERSITAIRE })
    mock(Project.find).mockReturnValue(selectable([{ _id: "p1" }, { _id: "p2" }]))
    withMeetings([])
    await meetingService.getAllMeetings("u1")
    expect(mock(Project.find)).toHaveBeenCalledWith({ academicSupervisor: "u1" })
    expect(mock(Meeting.find)).toHaveBeenCalledWith({ projectId: { $in: ["p1", "p2"] } })
  })

  it("cherche les projets suivis par un encadrant d'entreprise", async () => {
    mock(User.findById).mockResolvedValue({ role: UserRole.ENCADRANT_ENTREPRISE })
    mock(Project.find).mockReturnValue(selectable([{ _id: "p3" }]))
    withMeetings([])
    await meetingService.getAllMeetings("u1")
    expect(mock(Project.find)).toHaveBeenCalledWith({ companySupervisor: "u1" })
    expect(mock(Meeting.find)).toHaveBeenCalledWith({ projectId: { $in: ["p3"] } })
  })

  it("refuse un rôle qui n'a pas accès aux réunions", async () => {
    mock(User.findById).mockResolvedValue({ role: "AUTRE" })
    await expect(meetingService.getAllMeetings("u1")).rejects.toThrow(
      errors.AUTH.UNAUTHORIZED.message,
    )
  })
})

describe("MeetingService.deleteMeeting", () => {
  beforeEach(() => jest.resetAllMocks())

  it("refuse si la réunion n'existe pas", async () => {
    mock(Meeting.findById).mockResolvedValue(null)
    await expect(meetingService.deleteMeeting("m1", "u1")).rejects.toThrow(
      errors.VALIDATION.MEETING_NOT_FOUND.message,
    )
    expect(mock(Meeting.findByIdAndDelete)).not.toHaveBeenCalled()
  })

  it("ne supprime rien si l'utilisateur n'est pas l'organisateur", async () => {
    mock(Meeting.findById).mockResolvedValue({ plannedBy: "autre" })
    await expect(meetingService.deleteMeeting("m1", "u1")).rejects.toThrow(
      errors.AUTH.UNAUTHORIZED.message,
    )
    expect(mock(Meeting.findByIdAndDelete)).not.toHaveBeenCalled()
  })

  it("supprime et renvoie la réunion de son organisateur", async () => {
    const meeting = { plannedBy: "u1" }
    mock(Meeting.findById).mockResolvedValue(meeting)
    await expect(meetingService.deleteMeeting("m1", "u1")).resolves.toBe(meeting)
    expect(mock(Meeting.findByIdAndDelete)).toHaveBeenCalledWith("m1")
  })
})

describe("MeetingService.updateMeetingByStudent", () => {
  beforeEach(() => jest.resetAllMocks())

  it("refuse si la réunion n'existe pas", async () => {
    mock(Meeting.findById).mockResolvedValue(null)
    await expect(meetingService.updateMeetingByStudent("m1", "u1", {})).rejects.toThrow(
      "Meeting not found",
    )
  })

  it("refuse si l'utilisateur n'est pas l'organisateur", async () => {
    mock(Meeting.findById).mockResolvedValue({ plannedBy: "autre" })
    await expect(meetingService.updateMeetingByStudent("m1", "u1", {})).rejects.toThrow(
      "Unauthorized access",
    )
  })

  it("modifie seulement les champs autorisés et enregistre", async () => {
    const meeting: Record<string, unknown> = {
      plannedBy: "u1",
      title: "ancien",
      projectId: "p1",
      save: jest.fn().mockResolvedValue(undefined),
    }
    mock(Meeting.findById).mockResolvedValue(meeting)
    const data = { title: "nouveau", projectId: "autre-projet" } as unknown as Partial<TscheduleMeetingSchema>
    await meetingService.updateMeetingByStudent("m1", "u1", data)
    expect(meeting.title).toBe("nouveau")
    expect(meeting.projectId).toBe("p1")
    expect(meeting.save).toHaveBeenCalledTimes(1)
  })
})

describe("MeetingService.validateMeetingBySupervisor", () => {
  beforeEach(() => jest.resetAllMocks())

  it("refuse si la réunion n'existe pas", async () => {
    mock(Meeting.findById).mockResolvedValue(null)
    await expect(meetingService.validateMeetingBySupervisor("m1", "s1")).rejects.toThrow(
      errors.VALIDATION.MEETING_NOT_FOUND.message,
    )
  })

  it("refuse si le projet de la réunion n'existe plus", async () => {
    mock(Meeting.findById).mockResolvedValue({ projectId: "p1" })
    mock(Project.findById).mockResolvedValue(null)
    await expect(meetingService.validateMeetingBySupervisor("m1", "s1")).rejects.toThrow(
      errors.PROJECT.NO_PROJECT.message,
    )
  })

  it("refuse si ce n'est pas l'encadrant universitaire du projet", async () => {
    mock(Meeting.findById).mockResolvedValue({ projectId: "p1" })
    mock(Project.findById).mockResolvedValue({ academicSupervisor: { _id: "autre" } })
    await expect(meetingService.validateMeetingBySupervisor("m1", "s1")).rejects.toThrow(
      errors.AUTH.UNAUTHORIZED.message,
    )
  })

  it("date la validation et enregistre quand c'est le bon encadrant", async () => {
    const meeting: { projectId: string; validatedAt?: Date; save: jest.Mock } = {
      projectId: "p1",
      save: jest.fn().mockResolvedValue(undefined),
    }
    mock(Meeting.findById).mockResolvedValue(meeting)
    mock(Project.findById).mockResolvedValue({ academicSupervisor: { _id: "s1" } })
    await meetingService.validateMeetingBySupervisor("m1", "s1")
    expect(meeting.validatedAt).toBeInstanceOf(Date)
    expect(meeting.save).toHaveBeenCalledTimes(1)
  })
})