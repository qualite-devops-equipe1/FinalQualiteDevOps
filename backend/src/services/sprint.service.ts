import { Sprint } from "../models/sprint"
import { sprintAccessPipeline } from "../util/projectAccess"

class SprintService {
  async isAuthorizedForSprint(userId: string, sprintId: string) {
    const sprint = await Sprint.aggregate(sprintAccessPipeline(userId, sprintId))
    return sprint.length > 0
  }

  async getSprintsByProject(projectId: string) {
    return await Sprint.find({ projectId })
      .populate("projectId", "title description")
      .sort({ order: 1 })
  }
}

export default new SprintService()
