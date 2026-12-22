import mongoose from "mongoose"
import bcrypt from "bcrypt"
import { env } from "../config/env"
import { User } from "../models/user"
import { Project } from "../models/project"
import { Sprint } from "../models/sprint"
import { UserStory } from "../models/userStory"
import { Task } from "../models/task"
import { Meeting } from "../models/meeting"
import { TaskHistory } from "../models/taskHistory"
import { ReportVersion } from "../models/reportVersion"
import { Validation } from "../models/validation"
import {
  UserRole,
  ProjectState,
  SprintStatus,
  TaskStatus,
  MeetingStatus,
  RefModel,
} from "../models/enums"

const upsert = { upsert: true, new: true, setDefaultsOnInsert: true }

async function seedDatabase() {
  await mongoose.connect(env.MONGODB_URI)
  try {
    const seedPassword = process.env.SEED_PASSWORD
    if (!seedPassword) {
      throw new Error("SEED_PASSWORD manquant : voir .env.example")
    }
    const hashedPassword = await bcrypt.hash(seedPassword, 10)

    const student = (await User.findOneAndUpdate(
      { email: "john@example.com" },
      {
        $setOnInsert: {
          firstName: "John",
          lastName: "Doe",
          password: hashedPassword,
          role: UserRole.ETUDIANT,
        },
      },
      upsert,
    ))!

    const academicSupervisor = (await User.findOneAndUpdate(
      { email: "smith@univ.com" },
      {
        $setOnInsert: {
          firstName: "Dr. Smith",
          lastName: "Academic",
          password: hashedPassword,
          role: UserRole.ENCADRANT_UNIVERSITAIRE,
        },
      },
      upsert,
    ))!

    const companySupervisor = (await User.findOneAndUpdate(
      { email: "johnson@company.com" },
      {
        $setOnInsert: {
          firstName: "Ms. Johnson",
          lastName: "Company",
          password: hashedPassword,
          role: UserRole.ENCADRANT_ENTREPRISE,
        },
      },
      upsert,
    ))!

    const project = (await Project.findOneAndUpdate(
      { title: "Sample Project", student: student._id },
      {
        $setOnInsert: {
          description: "A sample project for seeding",
          state: ProjectState.ACTIVE,
          academicSupervisor: academicSupervisor._id,
          companySupervisor: companySupervisor._id,
          startDate: new Date(),
          endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days later
        },
      },
      upsert,
    ))!

    const sprint = (await Sprint.findOneAndUpdate(
      { projectId: project._id, title: "Sprint 1" },
      {
        $setOnInsert: {
          startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 days later
          endDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000), // 40 days later
          order: 1,
          status: SprintStatus.IN_PROGRESS,
        },
      },
      upsert,
    ))!

    const userStory = (await UserStory.findOneAndUpdate(
      { sprintId: sprint._id, title: "As a user, I want to login" },
      {
        $setOnInsert: {
          description: "User authentication feature",
          priority: 1,
        },
      },
      upsert,
    ))!

    const task = (await Task.findOneAndUpdate(
      { userStoryId: userStory._id, title: "Implement login form" },
      {
        $setOnInsert: {
          description: "Create UI for login",
          estimatedHours: 8,
          status: TaskStatus.IN_PROGRESS,
          assignedId: student._id,
        },
      },
      upsert,
    ))!

    const meeting = (await Meeting.findOneAndUpdate(
      { projectId: project._id, title: "Sprint Planning Meeting" },
      {
        $setOnInsert: {
          plannedDate: new Date(),
          refs: [
            {
              referredToId: userStory._id,
              referredToModel: RefModel.UserStory,
            },
          ],
          status: MeetingStatus.PLANNED,
          plannedBy: student._id,
        },
      },
      upsert,
    ))!

    await TaskHistory.findOneAndUpdate(
      { taskId: task._id, reason: "Started working on the task" },
      {
        $setOnInsert: {
          fromStatus: TaskStatus.TO_DO,
          toStatus: TaskStatus.IN_PROGRESS,
          changedBy: student._id,
        },
      },
      upsert,
    )

    await ReportVersion.findOneAndUpdate(
      { projectId: project._id, versionNumber: 1 },
      {
        $setOnInsert: {
          fileUrl: "https://example.com/report.pdf",
          notes: "Initial report",
          uploadedBy: student._id,
        },
      },
      upsert,
    )

    await Validation.findOneAndUpdate(
      { taskId: task._id, validatorId: academicSupervisor._id },
      {
        $setOnInsert: {
          status: "VALIDATED",
          meetingId: meeting._id,
          note: "Looks good",
        },
      },
      upsert,
    )

    console.log("Database seeded successfully")
  } finally {
    await mongoose.disconnect()
    console.log("Disconnected from MongoDB")
  }
}

seedDatabase().catch((error) => {
  console.error("Error seeding database:", error)
  process.exitCode = 1
})
