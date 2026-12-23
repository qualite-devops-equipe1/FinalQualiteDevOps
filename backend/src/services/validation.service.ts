import { Types } from "mongoose"
import { Validation } from "../models/validation"
import { TcreateValidationSchema } from "../schemas/validation.schema"
import { Task } from "../models/task"
import { lookupAndUnwind, taskValidationAccessPipeline } from "../util/projectAccess"

class ValidationService {
  async isAuthorizedForTaskValidation(userId: string, taskId: string) {
    const task = await Task.aggregate(taskValidationAccessPipeline(userId, taskId))
    return task.length > 0
  }

  async getValidationsByUserStoryId(userStoryId: string) {
    const validations = await Validation.aggregate([
      ...lookupAndUnwind("tasks", "taskId", "task"),
      { $match: { "task.userStoryId": new Types.ObjectId(userStoryId) } },
    ])
    return validations
  }

  async getValidationsBySprintId(sprintId: string) {
    const validations = await Validation.aggregate([
      ...lookupAndUnwind("tasks", "taskId", "task"),
      ...lookupAndUnwind("userstories", "task.userStoryId", "userStory"),
      { $match: { "userStory.sprintId": new Types.ObjectId(sprintId) } },
    ])
    return validations
  }

  async getValidationsByTaskId(taskId: string) {
    const validations = await Validation.find({ taskId })
    return validations
  }

  async createValidation(
    validation: TcreateValidationSchema,
    validatorId: string,
  ) {
    return await Validation.create({ ...validation, validatorId })
  }

  async getValidationById(validationId: string) {
    const validation = await Validation.findById(validationId)
    return validation
  }
}

export default new ValidationService()
