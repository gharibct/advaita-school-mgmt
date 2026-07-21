import type { Video } from "@/types";
import { classes } from "./classes";
import { addDays, createRng, fakeYoutubeId, isoDate, randInt } from "./seed";

const rng = createRng(202);

const LIBRARY_TITLES = [
  "Tattva Bodha - Full Discourse Recording",
  "Bhagavad Gita Chapter 2 - Recorded Session",
  "Upadesa Sara - Verse by Verse Explanation",
  "Atma Bodha - Introductory Talk",
  "Vivekachudamani - Selected Verses",
  "Kena Upanishad - Opening Session",
  "Katha Upanishad - Yama and Nachiketa",
  "Bhagavad Gita Chapter 12 - Path of Devotion",
  "Tattva Bodha - Question and Answer Session",
  "Special Talk - Introduction to Vedanta Study",
  "Bhagavad Gita Chapter 15 - The Supreme Person",
  "Upadesa Sara - Concluding Session",
  "Vivekachudamani - Nature of the Self",
  "Special Talk - Importance of a Teacher",
  "Katha Upanishad - Nature of the Atman",
  "Bhagavad Gita Chapter 4 - Path of Knowledge",
  "Atma Bodha - Concluding Reflections",
  "Kena Upanishad - Concluding Session",
  "Special Talk - Study Habits for Seekers",
  "Bhagavad Gita Chapter 18 - Summary and Conclusion",
];

const baseDate = new Date(2020, 0, 1);

export const videos: Video[] = LIBRARY_TITLES.map((title, i) => {
  const originalDate = addDays(baseDate, i * 40 + randInt(rng, 0, 10));
  return {
    id: `video-${i + 1}`,
    title,
    youtubeVideoId: fakeYoutubeId(rng),
    thumbnailUrl: undefined,
    durationMinutes: randInt(rng, 30, 80),
    originalClassDate: isoDate(originalDate),
    description: `Archived recording: ${title}. Available for reuse when creating new courses.`,
    usageCount: 0,
    status: "ACTIVE",
    createdAt: isoDate(originalDate),
  };
});

const reuseCandidates = classes.filter((_, i) => i % 17 === 0).slice(0, videos.length);
reuseCandidates.forEach((cls, i) => {
  const video = videos[i % videos.length];
  cls.sourceVideoId = video.id;
  cls.youtubeVideoId = video.youtubeVideoId;
});

videos.forEach((video) => {
  video.usageCount = classes.filter((c) => c.sourceVideoId === video.id).length;
});
