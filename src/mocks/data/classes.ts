import type { Class } from "@/types";
import { courses } from "./courses";
import { addDays, createRng, fakeYoutubeId, isoDate, randInt } from "./seed";

const rng = createRng(101);

const CLASS_TOPICS = [
  "Introduction and Invocation",
  "Meaning of the Opening Verse",
  "Nature of the Self",
  "Understanding the Teacher-Student Relationship",
  "The Nature of the World",
  "Discrimination Between the Real and the Unreal",
  "The Means of Knowledge",
  "Qualifications of a Seeker",
  "The Nature of Ignorance",
  "The Path of Devotion and Knowledge",
  "Reflection and Contemplation",
  "Understanding Detachment",
  "The Nature of Peace and Contentment",
  "Concluding Thoughts and Summary",
];

export const classes: Class[] = courses.flatMap((course) => {
  const count = 8 + (course.displayOrder % 3) + 2;
  const startDate = new Date(course.createdAt);
  return Array.from({ length: count }).map((_, i) => {
    const classDate = addDays(startDate, i * 7);
    return {
      id: `${course.id}-class-${i + 1}`,
      courseId: course.id,
      classNumber: i + 1,
      title: `Chapter ${i + 1}: ${CLASS_TOPICS[i % CLASS_TOPICS.length]}`,
      classDate: isoDate(classDate),
      description: `Class ${i + 1} of ${course.title}, focusing on ${CLASS_TOPICS[i % CLASS_TOPICS.length].toLowerCase()}.`,
      youtubeVideoId: fakeYoutubeId(rng),
      durationMinutes: randInt(rng, 35, 75),
      displayOrder: i + 1,
      status: i === count - 1 && course.displayOrder === 1 ? "DRAFT" : "PUBLISHED",
      createdAt: isoDate(classDate),
    };
  });
});
