import type { Course } from "@/types";
import { batches } from "./batches";
import { COURSE_TEXTS } from "./names";
import { createRng, pickMany } from "./seed";

const rng = createRng(42);

export const courses: Course[] = batches.flatMap((batch, batchIndex) => {
  const courseCount = 3 + (batchIndex % 2);
  const texts = pickMany(rng, COURSE_TEXTS, courseCount);
  return texts.map((text, i) => ({
    id: `course-${batch.id}-${i + 1}`,
    batchId: batch.id,
    schoolId: batch.schoolId,
    title: text.title,
    textOrBookName: text.title,
    description: `A structured study of ${text.title}, covering key verses and their meaning with practical reflection for daily life.`,
    durationYears: text.years,
    displayOrder: i + 1,
    status: batchIndex % 7 === 6 && i === courseCount - 1 ? "DRAFT" : "PUBLISHED",
    createdAt: batch.createdAt,
  }));
});
