import userStoryService from "../../src/services/userStory.service"
import { UserStory } from "../../src/models/userStory"
import { Sprint } from "../../src/models/sprint"
import errors from "../../src/util/errorsContants"

jest.mock("../../src/models/userStory", () => ({
  UserStory: {
    aggregate: jest.fn(),
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}))
jest.mock("../../src/models/sprint", () => ({ Sprint: { aggregate: jest.fn() } }))

const mock = (fn: unknown) => fn as jest.Mock

const USER_ID = "507f1f77bcf86cd799439011"
const SPRINT_ID = "507f1f77bcf86cd799439012"
const STORY_ID = "507f1f77bcf86cd799439013"

const expectHttpError = (
  promise: Promise<unknown>,
  statusCode: number,
  error: { message: string },
) => expect(promise).rejects.toMatchObject({ statusCode, message: error.message })

// Remplace la vérification d'autorisation par une réponse imposée
const authorizeSprint = (value: boolean) =>
  jest.spyOn(userStoryService, "isAuthorizedForSprint").mockResolvedValue(value)
const authorizeStory = (value: boolean) =>
  jest.spyOn(userStoryService, "isAuthorizedForUserStory").mockResolvedValue(value)

// Simule Model.findById(...).populate(...)
const populated = (value: unknown) => ({ populate: jest.fn().mockResolvedValue(value) })

describe("UserStoryService : autorisations", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("isAuthorizedForSprint : vrai quand la requête trouve le sprint", async () => {
    mock(Sprint.aggregate).mockResolvedValue([{ _id: SPRINT_ID }])
    await expect(userStoryService.isAuthorizedForSprint(USER_ID, SPRINT_ID)).resolves.toBe(true)
  })

  it("isAuthorizedForSprint : faux quand rien n'est trouvé", async () => {
    mock(Sprint.aggregate).mockResolvedValue([])
    await expect(userStoryService.isAuthorizedForSprint(USER_ID, SPRINT_ID)).resolves.toBe(false)
  })

  it("isAuthorizedForUserStory : vrai quand la requête trouve la user story", async () => {
    mock(UserStory.aggregate).mockResolvedValue([{ _id: STORY_ID }])
    await expect(userStoryService.isAuthorizedForUserStory(USER_ID, STORY_ID)).resolves.toBe(true)
  })

  it("isAuthorizedForUserStory : faux quand rien n'est trouvé", async () => {
    mock(UserStory.aggregate).mockResolvedValue([])
    await expect(userStoryService.isAuthorizedForUserStory(USER_ID, STORY_ID)).resolves.toBe(false)
  })
})

describe("UserStoryService.createUserStory", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (403) si l'utilisateur n'a pas accès au sprint", async () => {
    authorizeSprint(false)
    await expectHttpError(
      userStoryService.createUserStory(USER_ID, { sprintId: SPRINT_ID }),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
    expect(mock(UserStory.create)).not.toHaveBeenCalled()
  })

  it("crée la user story pour un utilisateur autorisé", async () => {
    const data = { sprintId: SPRINT_ID, title: "US" }
    authorizeSprint(true)
    mock(UserStory.create).mockResolvedValue({ _id: STORY_ID })
    await expect(userStoryService.createUserStory(USER_ID, data)).resolves.toEqual({ _id: STORY_ID })
    expect(mock(UserStory.create)).toHaveBeenCalledWith(data)
  })
})

describe("UserStoryService.getUserStoriesBySprint", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (403) si l'utilisateur n'a pas accès au sprint", async () => {
    authorizeSprint(false)
    await expectHttpError(
      userStoryService.getUserStoriesBySprint(USER_ID, SPRINT_ID),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
  })

  it("renvoie les user stories du sprint", async () => {
    const stories = [{ _id: STORY_ID }]
    authorizeSprint(true)
    mock(UserStory.find).mockReturnValue(populated(stories))
    await expect(userStoryService.getUserStoriesBySprint(USER_ID, SPRINT_ID)).resolves.toBe(stories)
    expect(mock(UserStory.find)).toHaveBeenCalledWith({ sprintId: SPRINT_ID })
  })
})

describe("UserStoryService.getUserStoryById", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (403) si l'utilisateur n'est pas autorisé", async () => {
    authorizeStory(false)
    await expectHttpError(
      userStoryService.getUserStoryById(USER_ID, STORY_ID),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
  })

  it("refuse (404) si la user story n'existe pas", async () => {
    authorizeStory(true)
    mock(UserStory.findById).mockReturnValue(populated(null))
    await expectHttpError(
      userStoryService.getUserStoryById(USER_ID, STORY_ID),
      404,
      errors.USER_STORY.NOT_FOUND,
    )
  })

  it("renvoie la user story trouvée", async () => {
    const story = { _id: STORY_ID }
    authorizeStory(true)
    mock(UserStory.findById).mockReturnValue(populated(story))
    await expect(userStoryService.getUserStoryById(USER_ID, STORY_ID)).resolves.toBe(story)
  })
})

describe("UserStoryService.updateUserStory", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (403) si l'utilisateur n'est pas autorisé", async () => {
    authorizeStory(false)
    await expectHttpError(
      userStoryService.updateUserStory(USER_ID, STORY_ID, { title: "x" }),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
    expect(mock(UserStory.findByIdAndUpdate)).not.toHaveBeenCalled()
  })

  it("refuse (404) si la user story n'existe pas", async () => {
    authorizeStory(true)
    mock(UserStory.findByIdAndUpdate).mockReturnValue(populated(null))
    await expectHttpError(
      userStoryService.updateUserStory(USER_ID, STORY_ID, { title: "x" }),
      404,
      errors.USER_STORY.NOT_FOUND,
    )
  })

  it("met à jour avec validation et renvoie la nouvelle version", async () => {
    const updated = { _id: STORY_ID, title: "x" }
    authorizeStory(true)
    mock(UserStory.findByIdAndUpdate).mockReturnValue(populated(updated))
    await expect(
      userStoryService.updateUserStory(USER_ID, STORY_ID, { title: "x" }),
    ).resolves.toBe(updated)
    expect(mock(UserStory.findByIdAndUpdate)).toHaveBeenCalledWith(
      STORY_ID,
      { title: "x" },
      { new: true, runValidators: true },
    )
  })
})

describe("UserStoryService.deleteUserStory", () => {
  beforeEach(() => jest.resetAllMocks())
  afterEach(() => jest.restoreAllMocks())

  it("refuse (403) si l'utilisateur n'est pas autorisé", async () => {
    authorizeStory(false)
    await expectHttpError(
      userStoryService.deleteUserStory(USER_ID, STORY_ID),
      403,
      errors.AUTH.FORBIDDEN_USER,
    )
    expect(mock(UserStory.findByIdAndDelete)).not.toHaveBeenCalled()
  })

  it("supprime la user story d'un utilisateur autorisé", async () => {
    authorizeStory(true)
    mock(UserStory.findByIdAndDelete).mockResolvedValue(undefined)
    await expect(userStoryService.deleteUserStory(USER_ID, STORY_ID)).resolves.toBe(true)
    expect(mock(UserStory.findByIdAndDelete)).toHaveBeenCalledWith(STORY_ID)
  })
})
