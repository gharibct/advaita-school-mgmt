import type { ActiveStatus, UserRole } from "./common";

export interface User {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
  status: ActiveStatus;
  profileImageUrl?: string;
  dateOfBirth?: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "password">;
