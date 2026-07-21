import type { ActiveStatus } from "./common";

export interface School {
  id: string;
  name: string;
  shortName: string;
  description: string;
  location: string;
  contactEmail: string;
  contactPhone: string;
  status: ActiveStatus;
  createdAt: string;
}
