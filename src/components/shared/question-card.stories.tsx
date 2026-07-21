import type { Meta, StoryObj } from "@storybook/nextjs";
import type { EnrichedQuestion } from "@/features/questions/hooks";
import { QuestionCard } from "./question-card";

const meta: Meta<typeof QuestionCard> = {
  title: "Shared/QuestionCard",
  component: QuestionCard,
  parameters: {
    layout: "padded",
    nextjs: { appDirectory: true },
  },
  decorators: [(Story) => <div className="max-w-lg"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof QuestionCard>;

const baseQuestion: EnrichedQuestion = {
  id: "question-demo-1",
  type: "CLASS_SPECIFIC",
  visibility: "PUBLIC",
  status: "ANSWERED",
  studentId: "user-student-demo",
  classId: "class-demo",
  courseId: "course-demo",
  schoolId: "school-1",
  questionText: "Could you please explain the meaning of this verse in simpler terms?",
  askedAt: "2024-02-01",
  updatedAt: "2024-02-02",
  studentName: "Ravi Krishnan",
  className: "Chapter 3: Nature of the Self",
  courseTitle: "Tattva Bodha",
  schoolName: "Ananta Vedanta School",
  answer: {
    id: "answer-demo-1",
    questionId: "question-demo-1",
    guruId: "user-guru-demo",
    answerText:
      "This point refers to steady, sincere effort in study combined with reflection. Please continue attending classes regularly.",
    answeredAt: "2024-02-02",
    guruName: "Guru Chandrasekaran",
  },
};

export const AnsweredPublic: Story = {
  args: { question: baseQuestion },
};

export const OpenPrivate: Story = {
  args: {
    question: { ...baseQuestion, status: "OPEN", visibility: "PRIVATE", answer: null },
  },
};

export const GeneralQuestion: Story = {
  args: {
    question: {
      ...baseQuestion,
      type: "GENERAL",
      classId: undefined,
      className: null,
      courseTitle: null,
    },
    showStudentName: true,
  },
};
