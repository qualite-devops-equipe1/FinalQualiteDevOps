import { sprintController } from "../../src/controllers/sprint.controller"
import { Sprint } from "../../src/models/sprint"
import { Project } from "../../src/models/project"
import errors from "../../src/util/errorsContants"
import { makeReq, makeRes, sentJson, expectNextHttpError } from "../helpers/express"

jest.mock("../../src/models/sprint", () => ({
  Sprint: {
    findById: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  },
}))
jest.mock("../../src/models/project", () => ({ Project: { findById: jest.fn() } }))
jest.mock("../../src/services/sprint.service", () => ({
  __esModule: true,
  default: {},
}))

const mock = (fn: unknown) => fn as jest.Mock
const d = (iso: string) => new Date(iso)

const PROJECT = {
  student: "u1",
  startDate: d("2026-01-01"),
  endDate: d("2026-12-31"),
}
const SPRINT = {
  _id: "s1",
  projectId: "p1",
  startDate: d("2026-03-01"),
  endDate: d("2026-03-31"),
  order: 2,
}
const UPDATED = { _id: "s1", title: "mis à jour" }

describe("sprintController.updateSprint", () => {
  let next: jest.Mock
  let res: ReturnType<typeof makeRes>

  const run = (overrides: Record<string, unknown> = {}) =>
    sprintController.updateSprint(
      makeReq({ params: { id: "s1" }, ...overrides }),
      res,
      next,
    )

  beforeEach(() => {
    jest.resetAllMocks()
    next = jest.fn()
    res = makeRes()
    // Situation par défaut : tout est valide, sans autre sprint
    mock(Sprint.findById).mockResolvedValue(SPRINT)
    mock(Project.findById).mockResolvedValue(PROJECT)
    mock(Sprint.find).mockReturnValue({ sort: jest.fn().mockResolvedValue([]) })
    mock(Sprint.findByIdAndUpdate).mockReturnValue({
      populate: jest.fn().mockResolvedValue(UPDATED),
    })
  })

  it("refuse (401) sans utilisateur connecté", async () => {
    await run({ user: undefined })
    expectNextHttpError(next, 401, errors.AUTH.UNAUTHORIZED)
  })

  it("refuse (404) si le sprint n'existe pas", async () => {
    mock(Sprint.findById).mockResolvedValue(null)
    await run()
    expectNextHttpError(next, 404, errors.SPRINT.SPRINT_NOTFOUND)
  })

  it("refuse (403) si le projet du sprint n'existe plus", async () => {
    mock(Project.findById).mockResolvedValue(null)
    await run()
    expectNextHttpError(next, 403, errors.AUTH.FORBIDDEN_ROLE)
  })

  it("refuse (403) si l'utilisateur n'est pas l'étudiant du projet", async () => {
    mock(Project.findById).mockResolvedValue({ ...PROJECT, student: "autre" })
    await run()
    expectNextHttpError(next, 403, errors.AUTH.FORBIDDEN_ROLE)
  })

  it("refuse (400) un début après la fin", async () => {
    await run({ body: { startDate: "2026-05-10", endDate: "2026-05-01" } })
    expectNextHttpError(next, 400, errors.SPRINT.INVALID_END_DATE)
  })

  it("refuse (400) un sprint qui commence avant le projet", async () => {
    await run({ body: { startDate: "2025-12-01", endDate: "2026-03-31" } })
    expectNextHttpError(next, 400, errors.SPRINT.NOT_IN_PROJECT_DATES)
  })

  it("refuse (400) un sprint qui finit après le projet", async () => {
    await run({ body: { endDate: "2027-02-01" } })
    expectNextHttpError(next, 400, errors.SPRINT.NOT_IN_PROJECT_DATES)
  })

  it("refuse (400) un numéro d'ordre déjà pris", async () => {
    mock(Sprint.findOne).mockResolvedValue({ _id: "s9" })
    await run({ body: { order: 3 } })
    expectNextHttpError(next, 400, errors.SPRINT.ORDER_EXISTS)
  })

  it("refuse (400) un début avant la fin du sprint précédent", async () => {
    mock(Sprint.find).mockReturnValue({
      sort: jest.fn().mockResolvedValue([
        { order: 1, startDate: d("2026-01-10"), endDate: d("2026-03-15") },
      ]),
    })
    await run()
    expectNextHttpError(next, 400, errors.SPRINT.START_BEFORE_PREVIOUS_END)
  })

  it("refuse (400) une fin après le début du sprint suivant", async () => {
    mock(Sprint.find).mockReturnValue({
      sort: jest.fn().mockResolvedValue([
        { order: 3, startDate: d("2026-03-20"), endDate: d("2026-04-30") },
      ]),
    })
    await run()
    expectNextHttpError(next, 400, errors.SPRINT.END_AFTER_NEXT_START)
  })

  it("met à jour seulement les champs fournis et renvoie le sprint", async () => {
    await run({
      body: { title: "Nouveau", startDate: "2026-03-02", endDate: "2026-03-30" },
    })
    expect(mock(Sprint.findByIdAndUpdate)).toHaveBeenCalledWith(
      "s1",
      { title: "Nouveau", startDate: d("2026-03-02"), endDate: d("2026-03-30") },
      { new: true, runValidators: true },
    )
    expect(sentJson(res)).toHaveBeenCalledWith({ data: UPDATED })
    expect(next).not.toHaveBeenCalled()
  })

  it("ne cherche pas de doublon quand l'ordre n'est pas modifié", async () => {
    await run({ body: { order: 2 } })
    expect(mock(Sprint.findOne)).not.toHaveBeenCalled()
    expect(sentJson(res)).toHaveBeenCalledWith({ data: UPDATED })
  })

  it("transmet une erreur inattendue au middleware d'erreurs", async () => {
    const boom = new Error("base indisponible")
    mock(Sprint.findById).mockRejectedValue(boom)
    await run()
    expect(next).toHaveBeenCalledWith(boom)
  })
})