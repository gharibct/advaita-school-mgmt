import type { ActiveStatus } from "./common";

export interface Batch {
  id: string;
  schoolId: string;
  name: string;
  startDate: string;
  durationYears: number;
  description: string;
  status: ActiveStatus;
  createdAt: string;
}
