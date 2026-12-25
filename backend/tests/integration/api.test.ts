import request from "supertest"
import mongoose from "mongoose"
import * as os from "os"
import app from "../../src/app"
import { User } from "../../src/models/user"
import { Project } from "../../src/models/project"
import { RefreshToken } from "../../src/models/refreshToken"

const suffix = Date.now()
const password = "motdepasse-de-test"
const emails = {
  student: `etudiant.${suffix}@example.com`,
  academic: `univ.${suffix}@example.com`,
  company: `entreprise.${suffix}@example.com`,
}

jest.setTimeout(30_000)

const signup = (firstName: string, email: string, role: string) =>
  request(app)
    .post("/api/auth/signup")
    .send({ firstName, lastName: "Test", email, password, role })

beforeAll(async () => {
  // Jest refuse l'import() dynamique du pilote MongoDB 7 : on lui fournit "os".
  await mongoose.connect(process.env.MONGODB_URI as string, {
    runtimeAdapters: { os },
  })
})

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    const users = await User.find({ email: { $in: Object.values(emails) } }, "_id")
    const ids = users.map((u) => u._id)
    await Project.deleteMany({ student: { $in: ids } })
    await RefreshToken.deleteMany({ user: { $in: ids } })
    await User.deleteMany({ _id: { $in: ids } })
  }
  await mongoose.disconnect()
})

describe("Chargement de l'application", () => {
  it("GET /health répond 200 sans jeton quand l'API et la base sont prêtes", async () => {
    const res = await request(app).get("/health")

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: "ok", database: "connected" })
  })

  it("refuse une route protégée sans jeton (401)", async () => {
    const res = await request(app).get("/api/projects")

    expect(res.status).toBe(401)
  })
})

describe("Parcours de bout en bout : inscription, connexion, création et lecture d'un projet", () => {
  it("refuse la connexion avec un mauvais mot de passe (401)", async () => {
    await signup("Etudiant", emails.student, "ETUDIANT")

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: emails.student, password: "mauvais-mot-de-passe" })

    expect(res.status).toBe(401)
  })

  it("un étudiant connecté crée un projet, puis le retrouve dans sa liste", async () => {
    const academic = await signup("Univ", emails.academic, "ENCADRANT_UNIVERSITAIRE")
    const company = await signup("Entreprise", emails.company, "ENCADRANT_ENTREPRISE")
    expect(academic.status).toBe(201)
    expect(company.status).toBe(201)
    expect(academic.body.password).toBeUndefined()

    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: emails.student, password })
    expect(login.status).toBe(200)
    const auth = { Authorization: `Bearer ${login.body.token}` }

    const created = await request(app)
      .post("/api/projects")
      .set(auth)
      .send({
        title: "Projet de test d'intégration",
        description: "Créé par un test automatique",
        academicSupervisor: academic.body._id,
        companySupervisor: company.body._id,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      })
    expect(created.status).toBe(201)

    const list = await request(app).get("/api/projects").set(auth)
    expect(list.status).toBe(200)
    expect(list.body.data).toHaveLength(1)
    expect(list.body.data[0].title).toBe("Projet de test d'intégration")
  })
})