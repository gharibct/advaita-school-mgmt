import type { QuestionStatus, QuestionType, QuestionVisibility } from "./common";

export interface Question {
  id: string;
  type: QuestionType;
  visibility: QuestionVisibility;
  status: QuestionStatus;
  studentId: string;
  classId?: string;
  courseId?: string;
  schoolId: string;
  questionText: string;
  askedAt: string;
  updatedAt: string;
}

export interface Answer {
  id: string;
  questionId: string;
  guruId: string;
  answerText: string;
  answeredAt: string;
}
