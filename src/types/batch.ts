import type { ActiveStatus } from "./common";

export interface Batch {
  id: string;
  schoolId: string;
  name: string;
  startYear: number;
  endYear: number;
  startDate: string;
  endDate: string;
  description: string;
  status: ActiveStatus;
  createdAt: string;
}
