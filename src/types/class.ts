import type { PublishStatus } from "./common";

export interface Class {
  id: string;
  courseId: string;
  classNumber: number;
  title: string;
  classDate: string;
  description: string;
  youtubeVideoId: string;
  durationMinutes: number;
  displayOrder: number;
  status: PublishStatus;
  sourceVideoId?: string;
  createdAt: string;
}
