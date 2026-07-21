import type { Answer, Question, QuestionStatus, QuestionVisibility } from "@/types";
import { classes } from "./classes";
import { courses } from "./courses";
import { guruSchoolMappings } from "./mappings";
import { QUESTION_PROMPTS } from "./names";
import { addDays, createRng, pick } from "./seed";
import { studentBatchMappings } from "./mappings";
import { students } from "./users";

const rng = createRng(505);

const answerTexts = [
  "This point refers to steady, sincere effort in study combined with reflection. Please continue attending classes regularly and revisit this portion after a few days.",
  "Please treat this as a guiding principle for daily conduct rather than a strict rule. Its purpose is to help the mind stay calm and focused on the teaching.",
  "This will become clearer as we progress through the next few classes. For now, focus on the overall meaning rather than every word.",
  "Yes, that understanding is correct. You may also revisit the earlier chapter for additional context before the next class.",
  "This is a common doubt at this stage of study. Please continue with patience; clarity develops gradually with repeated listening and reflection.",
];

const baseDate = new Date(2024, 0, 10);

interface GeneratedQuestion {
  question: Question;
  answer: Answer | null;
}

const STATUS_CYCLE: QuestionStatus[] = ["OPEN", "ANSWERED", "ANSWERED", "CLOSED"];
const VISIBILITY_CYCLE: QuestionVisibility[] = ["PUBLIC", "PUBLIC", "PRIVATE"];

function guruForSchool(schoolId: string): string {
  const mapping = guruSchoolMappings.find((m) => m.schoolId === schoolId && m.active);
  return mapping ? mapping.guruId : guruSchoolMappings[0].guruId;
}

const generated: GeneratedQuestion[] = [];
let qCounter = 0;
let aCounter = 0;

studentBatchMappings.slice(0, 26).forEach((mapping, i) => {
  const student = students.find((s) => s.id === mapping.studentId)!;
  const batchCourses = courses.filter((c) => c.batchId === mapping.batchId);
  if (batchCourses.length === 0) return;

  const isClassSpecific = i % 2 === 0;
  const status = STATUS_CYCLE[i % STATUS_CYCLE.length];
  const visibility = VISIBILITY_CYCLE[i % VISIBILITY_CYCLE.length];
  const askedAt = addDays(baseDate, i * 3).toISOString().slice(0, 10);

  qCounter += 1;
  const questionId = `question-${qCounter}`;

  let classId: string | undefined;
  let courseId: string | undefined;

  if (isClassSpecific) {
    const course = pick(rng, batchCourses);
    const courseClasses = classes.filter((c) => c.courseId === course.id);
    if (courseClasses.length > 0) {
      const cls = pick(rng, courseClasses);
      classId = cls.id;
      courseId = cls.courseId;
    }
  }

  const question: Question = {
    id: questionId,
    type: classId ? "CLASS_SPECIFIC" : "GENERAL",
    visibility,
    status,
    studentId: student.id,
    classId,
    courseId,
    schoolId: mapping.schoolId,
    questionText: QUESTION_PROMPTS[i % QUESTION_PROMPTS.length],
    askedAt,
    updatedAt: askedAt,
  };

  let answer: Answer | null = null;
  if (status === "ANSWERED" || status === "CLOSED") {
    aCounter += 1;
    answer = {
      id: `answer-${aCounter}`,
      questionId,
      guruId: guruForSchool(mapping.schoolId),
      answerText: answerTexts[i % answerTexts.length],
      answeredAt: addDays(baseDate, i * 3 + 1).toISOString().slice(0, 10),
    };
    question.updatedAt = answer.answeredAt;
  }

  generated.push({ question, answer });
});

export const questions: Question[] = generated.map((g) => g.question);
export const answers: Answer[] = generated
  .map((g) => g.answer)
  .filter((a): a is Answer => a !== null);
