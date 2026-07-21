export type ActiveStatus = "ACTIVE" | "INACTIVE";

export type PublishStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type UserRole = "STUDENT" | "GURU" | "ADMIN";

export type ClassProgressStatus =
  | "NOT_STARTED"
  | "WATCHED"
  | "ATTENDED_IN_PERSON";

export type CourseCompletionStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "COMPLETED";

export type QuestionType = "CLASS_SPECIFIC" | "GENERAL";

export type QuestionVisibility = "PRIVATE" | "PUBLIC";

export type QuestionStatus = "OPEN" | "ANSWERED" | "CLOSED";

export type FontSizePreference = "STANDARD" | "LARGE";

export interface ApiError {
  message: string;
  code?: string;
}
