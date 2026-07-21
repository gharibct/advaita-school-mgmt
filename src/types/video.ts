import type { ActiveStatus } from "./common";

export interface Video {
  id: string;
  title: string;
  youtubeVideoId: string;
  thumbnailUrl?: string;
  durationMinutes: number;
  originalClassDate: string;
  description: string;
  usageCount: number;
  status: ActiveStatus;
  createdAt: string;
}
