import { projectController } from "../../src/controllers/project.controller"
import { Project } from "../../src/models/project"
import { ProjectState } from "../../src/models/enums"
import errors from "../../src/util/errorsContants"
import { makeReq, makeRes, sentJson, expectNextHttpError } from "../helpers/express"

jest.mock("../../src/models/project", () => ({
  Project: { findById: jest.fn(), findOne: jest.fn(), findByIdAndUpdate: jest.fn() },
}))
jest.mock("../../src/models/user", () => ({ User: { findById: jest.fn() } }))

const mock = (fn: unknown) => fn as jest.Mock

const PROJECT = { _id: "p1", student: "u1", state: ProjectState.ACTIVE }
const UPDATED = { _id: "p1", title: "mis à jour" }

// Simule findByIdAndUpdate(...).populate(...).populate(...).populate(...)
const populated3 = (value: unknown) => ({
  populate: jest.fn().mockReturnValue({
    populate: jest.fn().mockReturnValue({
      populate: jest.fn().mockResolvedValue(value),
    }),
  }),
})

describe("projectController.updateProject", () => {
  let next: jest.Mock
  let res: ReturnType<typeof makeRes>

  const run = (overrides: Record<string, unknown> = {}) =>
    projectController.updateProject(
      makeReq({ params: { id: "p1" }, ...overrides }),
      res,
      next,
    )

  beforeEach(() => {
    jest.resetAllMocks()
    next = jest.fn()
    res = makeRes()
    mock(Project.findById).mockResolvedValue(PROJECT)
    mock(Project.findByIdAndUpdate).mockReturnValue(populated3(UPDATED))
  })

  it("refuse (401) sans utilisateur connecté", async () => {
    await run({ user: undefined })
    expectNextHttpError(next, 401, errors.AUTH.UNAUTHORIZED)
  })

  it("refuse (404) si le projet n'existe pas", async () => {
    mock(Project.findById).mockResolvedValue(null)
    await run()
    expectNextHttpError(next, 404, errors.PROJECT.NO_PROJECT)
  })

  it("refuse (403) si l'utilisateur n'est pas l'étudiant du projet", async () => {
    mock(Project.findById).mockResolvedValue({ ...PROJECT, student: "autre" })
    await run()
    expectNextHttpError(next, 403, errors.AUTH.FORBIDDEN_ROLE)
  })

  it("refuse (400) de réactiver un projet archivé si un autre est déjà actif", async () => {
    mock(Project.findById).mockResolvedValue({ ...PROJECT, state: ProjectState.ARCHIVED })
    mock(Project.findOne).mockResolvedValue({ _id: "p2" })
    await run({ body: { state: ProjectState.ACTIVE } })
    expectNextHttpError(next, 400, errors.PROJECT.CANNOT_REACTIVATE)
    expect(mock(Project.findOne)).toHaveBeenCalledWith({
      student: "u1",
      state: ProjectState.ACTIVE,
      _id: { $ne: "p1" },
    })
    expect(mock(Project.findByIdAndUpdate)).not.toHaveBeenCalled()
  })

  it("accepte la réactivation quand aucun autre projet n'est actif", async () => {
    mock(Project.findById).mockResolvedValue({ ...PROJECT, state: ProjectState.ARCHIVED })
    mock(Project.findOne).mockResolvedValue(null)
    await run({ body: { state: ProjectState.ACTIVE } })
    expect(mock(Project.findByIdAndUpdate)).toHaveBeenCalledTimes(1)
    expect(sentJson(res)).toHaveBeenCalledWith({ data: UPDATED })
  })

  it("refuse (400) un début après la fin", async () => {
    await run({ body: { startDate: "2026-05-10", endDate: "2026-05-01" } })
    expectNextHttpError(next, 400, errors.PROJECT.START_DATE_INVALID)
  })

  it("met à jour seulement les champs fournis et renvoie le projet", async () => {
    await run({ body: { title: "Nouveau" } })
    expect(mock(Project.findByIdAndUpdate)).toHaveBeenCalledWith(
      "p1",
      { title: "Nouveau" },
      { new: true, runValidators: true },
    )
    expect(sentJson(res)).toHaveBeenCalledWith({ data: UPDATED })
    expect(next).not.toHaveBeenCalled()
  })

  it("ne contrôle pas les dates quand une seule est fournie (comportement actuel)", async () => {
    await run({ body: { startDate: "2030-01-01" } })
    expect(next).not.toHaveBeenCalled()
    expect(mock(Project.findByIdAndUpdate)).toHaveBeenCalledTimes(1)
  })

  it("transmet une erreur inattendue au middleware d'erreurs", async () => {
    const boom = new Error("base indisponible")
    mock(Project.findById).mockRejectedValue(boom)
    await run()
    expect(next).toHaveBeenCalledWith(boom)
  })
})