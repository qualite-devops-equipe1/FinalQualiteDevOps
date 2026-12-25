import { PipelineStage, Types } from "mongoose"
import { TaskStatus } from "../models/enums"

// Requêtes d'agrégation qui répondent à la question : « cet utilisateur a-t-il
// accès au projet auquel appartient ce sprint / cette user story / cette tâche ? »

const MEMBER_ROLES = ["student", "companySupervisor", "academicSupervisor"] as const
const SUPERVISOR_ROLES = ["companySupervisor", "academicSupervisor"] as const

type ProjectRole = (typeof MEMBER_ROLES)[number]

export const lookupAndUnwind = (
  from: string,
  localField: string,
  as: string,
): PipelineStage[] => [
  { $lookup: { from, localField, foreignField: "_id", as } },
  { $unwind: `$${as}` },
]

const fromSprintToProject = lookupAndUnwind("projects", "projectId", "project")

const fromUserStoryToProject = [
  ...lookupAndUnwind("sprints", "sprintId", "sprint"),
  ...lookupAndUnwind("projects", "sprint.projectId", "project"),
]

const fromTaskToProject = [
  ...lookupAndUnwind("userstories", "userStoryId", "userStory"),
  ...lookupAndUnwind("sprints", "userStory.sprintId", "sprint"),
  ...lookupAndUnwind("projects", "sprint.projectId", "project"),
]

const matchProjectRole = (
  userId: string,
  roles: readonly ProjectRole[],
): PipelineStage => ({
  $match: {
    $or: roles.map((role) => ({
      [`project.${role}`]: new Types.ObjectId(userId),
    })),
  },
})

const accessPipeline = (
  firstMatch: Record<string, unknown>,
  toProject: PipelineStage[],
  userId: string,
  roles: readonly ProjectRole[] = MEMBER_ROLES,
): PipelineStage[] => [
  { $match: firstMatch },
  ...toProject,
  matchProjectRole(userId, roles),
  { $project: { _id: 1 } },
]

export const sprintAccessPipeline = (userId: string, sprintId: string) =>
  accessPipeline({ _id: new Types.ObjectId(sprintId) }, fromSprintToProject, userId)

export const userStoryAccessPipeline = (userId: string, userStoryId: string) =>
  accessPipeline({ _id: new Types.ObjectId(userStoryId) }, fromUserStoryToProject, userId)

export const taskAccessPipeline = (userId: string, taskId: string) =>
  accessPipeline({ _id: new Types.ObjectId(taskId) }, fromTaskToProject, userId)

// Validation d'une tâche : seulement si elle est terminée, et réservée aux encadrants
export const taskValidationAccessPipeline = (userId: string, taskId: string) =>
  accessPipeline(
    { _id: new Types.ObjectId(taskId), status: TaskStatus.DONE },
    fromTaskToProject,
    userId,
    SUPERVISOR_ROLES,
  )
