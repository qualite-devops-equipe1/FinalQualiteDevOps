import { Types } from "mongoose"
import dashboardService from "../../src/services/dashboard.service"
import { Project } from "../../src/models/project"
import { Sprint } from "../../src/models/sprint"
import { Task } from "../../src/models/task"
import { TaskHistory } from "../../src/models/taskHistory"
import { Meeting } from "../../src/models/meeting"
import { ReportVersion } from "../../src/models/reportVersion"
import { Validation } from "../../src/models/validation"
import { SprintStatus } from "../../src/models/enums"

jest.mock("../../src/models/project", () => ({
  Project: { find: jest.fn(), findOne: jest.fn(), findById: jest.fn() },
}))
jest.mock("../../src/models/sprint", () => ({
  Sprint: { find: jest.fn(), findById: jest.fn(), aggregate: jest.fn() },
}))
jest.mock("../../src/models/task", () => ({ Task: { aggregate: jest.fn() } }))
jest.mock("../../src/models/taskHistory", () => ({ TaskHistory: { aggregate: jest.fn() } }))
jest.mock("../../src/models/meeting", () => ({ Meeting: { find: jest.fn() } }))
jest.mock("../../src/models/reportVersion", () => ({ ReportVersion: { find: jest.fn() } }))
jest.mock("../../src/models/validation", () => ({ Validation: { aggregate: jest.fn() } }))

const mock = (fn: unknown) => fn as jest.Mock

const PROJECT_ID = "507f1f77bcf86cd799439011"
const SPRINT_ID = "507f1f77bcf86cd799439012"
const USER_ID = "507f1f77bcf86cd799439013"
const OTHER_ID = "507f1f77bcf86cd799439014"
const IDS = [new Types.ObjectId(PROJECT_ID)]

// Simule Model.find(...).sort(...).populate(...).limit(...).select(...).lean() :
// chaque méthode renvoie la même chaîne, et attendre la chaîne donne la valeur.
const chain = (value: unknown) => {
  const q: Record<string, unknown> = {}
  for (const method of ["sort", "populate", "limit", "select", "lean"]) {
    q[method] = jest.fn(() => q)
  }
  q.then = (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
    Promise.resolve(value).then(resolve, reject)
  return q as Record<string, jest.Mock>
}

const sentPipeline = (model: unknown, call = 0) => mock(model).mock.calls[call][0]

const MEMBER_FILTER = {
  $or: [
    { student: USER_ID },
    { companySupervisor: USER_ID },
    { academicSupervisor: USER_ID },
  ],
}

beforeEach(() => jest.resetAllMocks())

describe("DashboardService : projets", () => {
  it("getUserProjects cherche les projets de l'utilisateur avec leurs personnes", async () => {
    const q = chain([{ _id: "p1" }])
    mock(Project.find).mockReturnValue(q)
    await expect(dashboardService.getUserProjects(USER_ID)).resolves.toEqual([{ _id: "p1" }])
    expect(mock(Project.find)).toHaveBeenCalledWith(MEMBER_FILTER)
    expect(q.populate).toHaveBeenCalledWith("student", "firstName lastName email")
    expect(q.populate).toHaveBeenCalledWith("companySupervisor", "firstName lastName email")
    expect(q.populate).toHaveBeenCalledWith("academicSupervisor", "firstName lastName email")
    expect(q.lean).toHaveBeenCalled()
  })

  it("getProjectBasicInfo ne renvoie que l'identifiant et le titre", async () => {
    const q = chain([{ _id: "p1", title: "T" }])
    mock(Project.find).mockReturnValue(q)
    await expect(dashboardService.getProjectBasicInfo(USER_ID)).resolves.toEqual([
      { _id: "p1", title: "T" },
    ])
    expect(mock(Project.find)).toHaveBeenCalledWith(MEMBER_FILTER)
    expect(q.select).toHaveBeenCalledWith("_id title")
  })

  it("isUserAuthorizedForProject renvoie vrai quand le projet est trouvé", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: PROJECT_ID })
    await expect(
      dashboardService.isUserAuthorizedForProject(USER_ID, PROJECT_ID),
    ).resolves.toBe(true)
    expect(mock(Project.findOne)).toHaveBeenCalledWith({ _id: PROJECT_ID, ...MEMBER_FILTER })
  })

  it("isUserAuthorizedForProject renvoie faux quand rien n'est trouvé", async () => {
    mock(Project.findOne).mockResolvedValue(null)
    await expect(
      dashboardService.isUserAuthorizedForProject(USER_ID, PROJECT_ID),
    ).resolves.toBe(false)
  })

  it("getProjectById renvoie le projet avec ses personnes", async () => {
    const q = chain({ _id: PROJECT_ID })
    mock(Project.findById).mockReturnValue(q)
    await expect(dashboardService.getProjectById(PROJECT_ID)).resolves.toEqual({ _id: PROJECT_ID })
    expect(mock(Project.findById)).toHaveBeenCalledWith(PROJECT_ID)
    expect(q.populate).toHaveBeenCalledTimes(3)
  })
})

describe("DashboardService : sprints et réunions", () => {
  it("getSprintsByProjectIds trie les sprints par ordre", async () => {
    const q = chain([{ order: 1 }])
    mock(Sprint.find).mockReturnValue(q)
    await expect(dashboardService.getSprintsByProjectIds(IDS)).resolves.toEqual([{ order: 1 }])
    expect(mock(Sprint.find)).toHaveBeenCalledWith({ projectId: { $in: IDS } })
    expect(q.sort).toHaveBeenCalledWith({ order: 1 })
  })

  it("getUpcomingMeetings : les 5 prochaines réunions planifiées", async () => {
    const q = chain([{ _id: "m1" }])
    mock(Meeting.find).mockReturnValue(q)
    await expect(dashboardService.getUpcomingMeetings(IDS)).resolves.toEqual([{ _id: "m1" }])
    expect(mock(Meeting.find)).toHaveBeenCalledWith({
      projectId: { $in: IDS },
      plannedDate: { $gte: expect.any(Date) },
      status: "PLANNED",
    })
    expect(q.sort).toHaveBeenCalledWith({ plannedDate: 1 })
    expect(q.limit).toHaveBeenCalledWith(5)
  })

  it("getRecentReportVersions : les 5 dernières versions de rapport", async () => {
    const q = chain([{ _id: "r1" }])
    mock(ReportVersion.find).mockReturnValue(q)
    await expect(dashboardService.getRecentReportVersions(IDS)).resolves.toEqual([{ _id: "r1" }])
    expect(q.sort).toHaveBeenCalledWith({ createdAt: -1 })
    expect(q.limit).toHaveBeenCalledWith(5)
    expect(q.populate).toHaveBeenCalledWith("projectId", "title")
  })

  it("getSprintsStatistics : requête d'agrégation figée et résultat renvoyé", async () => {
    mock(Sprint.aggregate).mockResolvedValue([{ _id: "s1" }])
    await expect(dashboardService.getSprintsStatistics(IDS)).resolves.toEqual([{ _id: "s1" }])
    expect(sentPipeline(Sprint.aggregate)).toMatchSnapshot()
  })
})

describe("DashboardService : statistiques de tâches et validations", () => {
  it("getTasksStatistics : requête d'agrégation figée et résultat renvoyé", async () => {
    mock(Task.aggregate).mockResolvedValue([{ _id: PROJECT_ID, totalTasks: 3 }])
    await expect(dashboardService.getTasksStatistics(IDS)).resolves.toEqual([
      { _id: PROJECT_ID, totalTasks: 3 },
    ])
    expect(sentPipeline(Task.aggregate)).toMatchSnapshot()
  })

  it("getPendingValidationsCount renvoie le compte trouvé", async () => {
    mock(Validation.aggregate).mockResolvedValue([{ count: 4 }])
    await expect(dashboardService.getPendingValidationsCount(IDS)).resolves.toBe(4)
    expect(sentPipeline(Validation.aggregate)).toMatchSnapshot()
  })

  it("getPendingValidationsCount renvoie 0 quand il n'y a aucune validation en attente", async () => {
    mock(Validation.aggregate).mockResolvedValue([])
    await expect(dashboardService.getPendingValidationsCount(IDS)).resolves.toBe(0)
  })
})

describe("DashboardService.getTimelineData", () => {
  it("rassemble réunions, historiques, validations et versions de rapport", async () => {
    const meetingsQ = chain([{ _id: "m1" }])
    const reportsQ = chain([{ _id: "r1" }])
    mock(Meeting.find).mockReturnValue(meetingsQ)
    mock(ReportVersion.find).mockReturnValue(reportsQ)
    mock(TaskHistory.aggregate).mockResolvedValue([{ _id: "h1" }])
    mock(Validation.aggregate).mockResolvedValue([{ _id: "v1" }])

    await expect(dashboardService.getTimelineData(IDS)).resolves.toEqual({
      meetings: [{ _id: "m1" }],
      taskHistories: [{ _id: "h1" }],
      validations: [{ _id: "v1" }],
      reportVersions: [{ _id: "r1" }],
    })
    expect(mock(Meeting.find)).toHaveBeenCalledWith({ projectId: { $in: IDS } })
    expect(meetingsQ.sort).toHaveBeenCalledWith({ plannedDate: -1 })
    expect(reportsQ.sort).toHaveBeenCalledWith({ createdAt: -1 })
    expect(sentPipeline(TaskHistory.aggregate)).toMatchSnapshot("historique des tâches")
    expect(sentPipeline(Validation.aggregate)).toMatchSnapshot("validations")
  })
})

describe("DashboardService.getProjectDetails", () => {
  it("rassemble sprints, user stories, tâches, réunions, validations et rapports", async () => {
    const sprintsQ = chain([{ _id: "s1" }])
    const meetingsQ = chain([{ _id: "m1" }])
    const reportsQ = chain([{ _id: "r1" }])
    mock(Sprint.find).mockReturnValue(sprintsQ)
    mock(Meeting.find).mockReturnValue(meetingsQ)
    mock(ReportVersion.find).mockReturnValue(reportsQ)
    mock(Task.aggregate)
      .mockResolvedValueOnce([{ _id: "us1" }])
      .mockResolvedValueOnce([{ _id: "TODO" }])
    mock(Validation.aggregate).mockResolvedValue([{ _id: true }])

    await expect(dashboardService.getProjectDetails(PROJECT_ID)).resolves.toEqual({
      sprints: [{ _id: "s1" }],
      userStories: [{ _id: "us1" }],
      tasks: [{ _id: "TODO" }],
      meetings: [{ _id: "m1" }],
      validations: [{ _id: true }],
      reportVersions: [{ _id: "r1" }],
    })
    expect(mock(Sprint.find)).toHaveBeenCalledWith({ projectId: PROJECT_ID })
    expect(meetingsQ.limit).toHaveBeenCalledWith(10)
    expect(sentPipeline(Task.aggregate, 0)).toMatchSnapshot("tâches par user story")
    expect(sentPipeline(Task.aggregate, 1)).toMatchSnapshot("tâches par statut")
    expect(sentPipeline(Validation.aggregate)).toMatchSnapshot("validations du projet")

    // Le snapshot affiche un ObjectId comme une simple chaîne : on vérifie ici le type.
    const byProject = { $match: { "sprint.projectId": new Types.ObjectId(PROJECT_ID) } }
    expect(sentPipeline(Task.aggregate, 0)).toContainEqual(byProject)
    expect(sentPipeline(Task.aggregate, 1)).toContainEqual(byProject)
    expect(sentPipeline(Validation.aggregate)).toContainEqual(byProject)
  })
})

describe("DashboardService.getSprintDetails", () => {
  it("renvoie le sprint, ses user stories et le nombre de tâches par statut", async () => {
    mock(Sprint.findById).mockReturnValue(chain({ _id: SPRINT_ID }))
    mock(Task.aggregate)
      .mockResolvedValueOnce([{ _id: "us1", totalTasks: 2 }])
      .mockResolvedValueOnce([
        { _id: "TODO", count: 1 },
        { _id: "DONE", count: 3 },
      ])

    await expect(dashboardService.getSprintDetails(SPRINT_ID)).resolves.toEqual({
      sprint: { _id: SPRINT_ID },
      userStories: [{ _id: "us1", totalTasks: 2 }],
      tasksByStatus: [
        { status: "TODO", count: 1 },
        { status: "DONE", count: 3 },
      ],
    })
    expect(sentPipeline(Task.aggregate, 0)).toMatchSnapshot("user stories du sprint")
    expect(sentPipeline(Task.aggregate, 1)).toMatchSnapshot("statuts du sprint")

    // Même précaution : le snapshot ne distingue pas un ObjectId d'une chaîne.
    const bySprint = { $match: { "userStory.sprintId": new Types.ObjectId(SPRINT_ID) } }
    expect(sentPipeline(Task.aggregate, 0)).toContainEqual(bySprint)
    expect(sentPipeline(Task.aggregate, 1)).toContainEqual(bySprint)
  })
})

describe("DashboardService.getProjectsSummary", () => {
  const stubSources = (overrides: Record<string, unknown> = {}) => {
    const values = {
      projects: [{ _id: "p1" }, { _id: "p2" }],
      sprints: [
        { status: SprintStatus.IN_PROGRESS },
        { status: SprintStatus.PLANNED },
        { status: SprintStatus.IN_PROGRESS },
      ],
      tasksStats: [
        { totalTasks: 6, completedTasks: 3 },
        { totalTasks: 2, completedTasks: 1 },
      ],
      pending: 4,
      meetings: [{}, {}],
      reports: [{}],
      ...overrides,
    }
    jest.spyOn(dashboardService, "getUserProjects").mockResolvedValue(values.projects as never)
    jest.spyOn(dashboardService, "getSprintsByProjectIds").mockResolvedValue(values.sprints as never)
    jest.spyOn(dashboardService, "getTasksStatistics").mockResolvedValue(values.tasksStats as never)
    jest.spyOn(dashboardService, "getPendingValidationsCount").mockResolvedValue(values.pending as never)
    jest.spyOn(dashboardService, "getUpcomingMeetings").mockResolvedValue(values.meetings as never)
    jest.spyOn(dashboardService, "getRecentReportVersions").mockResolvedValue(values.reports as never)
  }
  afterEach(() => jest.restoreAllMocks())

  it("calcule les totaux, les sprints actifs et le taux d'avancement", async () => {
    stubSources()
    await expect(dashboardService.getProjectsSummary(USER_ID)).resolves.toEqual({
      totalProjects: 2,
      activeSprints: 2,
      totalTasks: 8,
      completionRate: 50,
      pendingValidations: 4,
      upcomingMeetings: 2,
      recentReports: 1,
    })
  })

  it("donne un taux d'avancement de 0 quand il n'y a aucune tâche", async () => {
    stubSources({ tasksStats: [] })
    const summary = await dashboardService.getProjectsSummary(USER_ID)
    expect(summary.totalTasks).toBe(0)
    expect(summary.completionRate).toBe(0)
  })
})

describe("DashboardService.getActiveProjects", () => {
  afterEach(() => jest.restoreAllMocks())

  it("ne garde que les projets ayant un sprint en cours, avec leur avancement", async () => {
    jest.spyOn(dashboardService, "getUserProjects").mockResolvedValue([
      { _id: PROJECT_ID, title: "A" },
      { _id: OTHER_ID, title: "B" },
    ] as never)
    jest.spyOn(dashboardService, "getSprintsByProjectIds").mockResolvedValue([
      { projectId: PROJECT_ID, status: SprintStatus.IN_PROGRESS },
      { projectId: PROJECT_ID, status: SprintStatus.PLANNED },
      { projectId: OTHER_ID, status: SprintStatus.PLANNED },
    ] as never)
    jest.spyOn(dashboardService, "getTasksStatistics").mockResolvedValue([
      { _id: PROJECT_ID, totalTasks: 4, completedTasks: 1 },
    ] as never)

    await expect(dashboardService.getActiveProjects(USER_ID)).resolves.toEqual({
      activeProjects: [
        { _id: PROJECT_ID, title: "A", activeSprints: 1, totalSprints: 2, completionRate: 25 },
      ],
      totalActiveProjects: 1,
    })
  })

  it("donne un avancement de 0 quand le projet actif n'a aucune statistique de tâches", async () => {
    jest.spyOn(dashboardService, "getUserProjects").mockResolvedValue([
      { _id: PROJECT_ID },
    ] as never)
    jest.spyOn(dashboardService, "getSprintsByProjectIds").mockResolvedValue([
      { projectId: PROJECT_ID, status: SprintStatus.IN_PROGRESS },
    ] as never)
    jest.spyOn(dashboardService, "getTasksStatistics").mockResolvedValue([] as never)

    const result = await dashboardService.getActiveProjects(USER_ID)
    expect(result.activeProjects[0].completionRate).toBe(0)
  })
})
