import reportService from "../../src/services/report.service"
import { Project } from "../../src/models/project"
import { ReportVersion } from "../../src/models/reportVersion"
import errors from "../../src/util/errorsContants"
import { TUpdateReportSchema } from "../../src/schemas/report.schema"

jest.mock("../../src/models/project", () => ({
  Project: { findById: jest.fn(), findOne: jest.fn(), find: jest.fn() },
}))
jest.mock("../../src/models/reportVersion", () => ({
  ReportVersion: {
    findOne: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    find: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}))

const mock = (fn: unknown) => fn as jest.Mock

const USER_ID = "u1"
const PROJECT_ID = "p1"
const REPORT_ID = "r1"

const expectHttpError = (
  promise: Promise<unknown>,
  statusCode: number,
  error: { message: string },
) => expect(promise).rejects.toMatchObject({ statusCode, message: error.message })

// Simule ReportVersion.findById(...).populate(...)
const populated = (value: unknown) => ({ populate: jest.fn().mockResolvedValue(value) })

describe("ReportService.isAuthorizedForProject", () => {
  beforeEach(() => jest.resetAllMocks())

  it("renvoie faux si le projet n'existe pas", async () => {
    mock(Project.findById).mockResolvedValue(null)
    await expect(reportService.isAuthorizedForProject(USER_ID, PROJECT_ID)).resolves.toBe(false)
  })

  it.each([
    ["l'étudiant", { student: USER_ID }],
    ["l'encadrant universitaire", { academicSupervisor: USER_ID }],
    ["l'encadrant d'entreprise", { companySupervisor: USER_ID }],
  ])("renvoie vrai pour %s du projet", async (_role, project) => {
    mock(Project.findById).mockResolvedValue(project)
    await expect(reportService.isAuthorizedForProject(USER_ID, PROJECT_ID)).resolves.toBe(true)
  })

  it("renvoie faux pour un utilisateur étranger au projet", async () => {
    mock(Project.findById).mockResolvedValue({
      student: "a",
      academicSupervisor: "b",
      companySupervisor: "c",
    })
    await expect(reportService.isAuthorizedForProject(USER_ID, PROJECT_ID)).resolves.toBe(false)
  })
})

describe("ReportService.uploadReport", () => {
  beforeEach(() => jest.resetAllMocks())

  // Simule ReportVersion.findOne(...).sort(...).select(...)
  const latest = (value: unknown) =>
    mock(ReportVersion.findOne).mockReturnValue({
      sort: jest.fn().mockReturnValue({ select: jest.fn().mockResolvedValue(value) }),
    })

  it("refuse (404) si l'étudiant n'a pas de projet", async () => {
    mock(Project.findOne).mockResolvedValue(null)
    await expectHttpError(
      reportService.uploadReport(USER_ID, "http://f"),
      404,
      errors.PROJECT.NO_PROJECT,
    )
  })

  it("refuse (403) si le projet trouvé n'appartient pas à l'utilisateur", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: PROJECT_ID, student: "autre" })
    await expectHttpError(
      reportService.uploadReport(USER_ID, "http://f"),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
  })

  it("crée la version 0 quand il n'y a encore aucun rapport", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: PROJECT_ID, student: USER_ID })
    latest(null)
    const done = { _id: REPORT_ID }
    mock(ReportVersion.create).mockResolvedValue({ populate: jest.fn().mockResolvedValue(done) })

    await expect(
      reportService.uploadReport(USER_ID, "http://f", "notes", "rapport.pdf"),
    ).resolves.toBe(done)
    expect(mock(ReportVersion.create)).toHaveBeenCalledWith({
      uploadedBy: USER_ID,
      versionNumber: 0,
      fileUrl: "http://f",
      projectId: PROJECT_ID,
      notes: "notes",
      originalFileName: "rapport.pdf",
    })
  })

  it("incrémente le numéro de version du dernier rapport", async () => {
    mock(Project.findOne).mockResolvedValue({ _id: PROJECT_ID, student: USER_ID })
    latest({ versionNumber: 3 })
    mock(ReportVersion.create).mockResolvedValue({ populate: jest.fn().mockResolvedValue({}) })

    await reportService.uploadReport(USER_ID, "http://f")
    expect(mock(ReportVersion.create)).toHaveBeenCalledWith(
      expect.objectContaining({ versionNumber: 4 }),
    )
  })
})

describe("ReportService.getReportById", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (404) si le rapport n'existe pas", async () => {
    mock(ReportVersion.findById).mockReturnValue(populated(null))
    await expectHttpError(
      reportService.getReportById(USER_ID, REPORT_ID),
      404,
      errors.VALIDATION.REPORT_NOT_FOUND,
    )
  })

  it("refuse (500) si le rapport n'est rattaché à aucun projet", async () => {
    mock(ReportVersion.findById).mockReturnValue(populated({ projectId: undefined }))
    await expectHttpError(
      reportService.getReportById(USER_ID, REPORT_ID),
      500,
      errors.REPORT.MISSING_PROJECT_ID,
    )
  })

  it("refuse (403) si l'utilisateur n'a pas accès au projet", async () => {
    mock(ReportVersion.findById).mockReturnValue(populated({ projectId: PROJECT_ID }))
    jest.spyOn(reportService, "isAuthorizedForProject").mockResolvedValue(false)
    await expectHttpError(
      reportService.getReportById(USER_ID, REPORT_ID),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
  })

  it("renvoie le rapport à un utilisateur autorisé", async () => {
    const report = { projectId: PROJECT_ID }
    mock(ReportVersion.findById).mockReturnValue(populated(report))
    jest.spyOn(reportService, "isAuthorizedForProject").mockResolvedValue(true)
    await expect(reportService.getReportById(USER_ID, REPORT_ID)).resolves.toBe(report)
  })
})

describe("ReportService.getAllReports", () => {
  beforeEach(() => jest.resetAllMocks())

  it("renvoie les rapports de tous les projets de l'utilisateur, du plus récent au plus ancien", async () => {
    const reports = [{ versionNumber: 2 }, { versionNumber: 1 }]
    mock(Project.find).mockReturnValue({
      select: jest.fn().mockResolvedValue([{ _id: "p1" }, { _id: "p2" }]),
    })
    const sort = jest.fn().mockResolvedValue(reports)
    mock(ReportVersion.find).mockReturnValue({ populate: jest.fn().mockReturnValue({ sort }) })

    await expect(reportService.getAllReports(USER_ID)).resolves.toBe(reports)
    expect(mock(ReportVersion.find)).toHaveBeenCalledWith({ projectId: { $in: ["p1", "p2"] } })
    expect(sort).toHaveBeenCalledWith({ versionNumber: -1 })
  })
})

describe("ReportService.updateReport", () => {
  beforeEach(() => jest.resetAllMocks())

  const data = { notes: "nouveau" } as unknown as TUpdateReportSchema

  it("refuse (404) si le rapport n'existe pas", async () => {
    mock(ReportVersion.findById).mockResolvedValue(null)
    await expectHttpError(
      reportService.updateReport(USER_ID, REPORT_ID, data),
      404,
      errors.VALIDATION.REPORT_NOT_FOUND,
    )
  })

  it("refuse (403) si l'utilisateur n'est pas l'auteur du rapport", async () => {
    mock(ReportVersion.findById).mockResolvedValue({ uploadedBy: "autre" })
    await expectHttpError(
      reportService.updateReport(USER_ID, REPORT_ID, data),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
    expect(mock(ReportVersion.findByIdAndUpdate)).not.toHaveBeenCalled()
  })

  it("met à jour avec validation quand l'utilisateur est l'auteur", async () => {
    const updated = { _id: REPORT_ID }
    mock(ReportVersion.findById).mockResolvedValue({ uploadedBy: USER_ID })
    mock(ReportVersion.findByIdAndUpdate).mockResolvedValue(updated)
    await expect(reportService.updateReport(USER_ID, REPORT_ID, data)).resolves.toBe(updated)
    expect(mock(ReportVersion.findByIdAndUpdate)).toHaveBeenCalledWith(REPORT_ID, data, {
      new: true,
      runValidators: true,
    })
  })
})

describe("ReportService.deleteReport", () => {
  beforeEach(() => jest.resetAllMocks())

  it("refuse (404) si le rapport n'existe pas", async () => {
    mock(ReportVersion.findById).mockResolvedValue(null)
    await expectHttpError(
      reportService.deleteReport(USER_ID, REPORT_ID),
      404,
      errors.VALIDATION.REPORT_NOT_FOUND,
    )
  })

  it("refuse (403) si l'utilisateur n'est pas l'auteur du rapport", async () => {
    mock(ReportVersion.findById).mockResolvedValue({ uploadedBy: "autre" })
    await expectHttpError(
      reportService.deleteReport(USER_ID, REPORT_ID),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
    expect(mock(ReportVersion.findByIdAndDelete)).not.toHaveBeenCalled()
  })

  it("supprime le rapport de son auteur", async () => {
    mock(ReportVersion.findById).mockResolvedValue({ uploadedBy: USER_ID })
    mock(ReportVersion.findByIdAndDelete).mockResolvedValue(undefined)
    await expect(reportService.deleteReport(USER_ID, REPORT_ID)).resolves.toBe(true)
    expect(mock(ReportVersion.findByIdAndDelete)).toHaveBeenCalledWith(REPORT_ID)
  })
})
