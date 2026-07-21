import type { PublishStatus } from "./common";

export interface Course {
  id: string;
  batchId: string;
  schoolId: string;
  title: string;
  textOrBookName: string;
  description: string;
  durationYears: number;
  displayOrder: number;
  coverImageUrl?: string;
  status: PublishStatus;
  createdAt: string;
}
