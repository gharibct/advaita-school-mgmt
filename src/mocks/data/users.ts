import type { User } from "@/types";
import { batches } from "./batches";
import { schools } from "./schools";
import { FIRST_NAMES, LAST_NAMES, fullName } from "./names";
import { createRng, randInt } from "./seed";

const rng = createRng(303);

const MOCK_PASSWORD = "password";

export const demoStudent: User = {
  id: "user-student-demo",
  role: "STUDENT",
  fullName: "Ravi Krishnan",
  email: "student@example.com",
  mobileNumber: "+91 90000 20001",
  password: MOCK_PASSWORD,
  status: "ACTIVE",
  dateOfBirth: "1985-04-12",
  createdAt: "2023-06-05",
};

export const demoGuru: User = {
  id: "user-guru-demo",
  role: "GURU",
  fullName: "Guru Chandrasekaran",
  email: "guru@example.com",
  mobileNumber: "+91 90000 30001",
  password: MOCK_PASSWORD,
  status: "ACTIVE",
  createdAt: "2021-06-10",
};

export const demoAdmin: User = {
  id: "user-admin-demo",
  role: "ADMIN",
  fullName: "Meera Sundaram",
  email: "admin@example.com",
  mobileNumber: "+91 90000 40001",
  password: MOCK_PASSWORD,
  status: "ACTIVE",
  createdAt: "2021-01-01",
};

function generateStudents(count: number): User[] {
  const result: User[] = [];
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3 + 1) % LAST_NAMES.length];
    const dobYear = randInt(rng, 1950, 2009);
    result.push({
      id: `user-student-${i + 1}`,
      role: "STUDENT",
      fullName: fullName(first, last),
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@example.com`,
      mobileNumber: `+91 9${String(100000000 + i * 137).slice(0, 9)}`,
      password: MOCK_PASSWORD,
      status: i % 15 === 14 ? "INACTIVE" : "ACTIVE",
      dateOfBirth: `${dobYear}-${String(randInt(rng, 1, 12)).padStart(2, "0")}-${String(randInt(rng, 1, 28)).padStart(2, "0")}`,
      createdAt: "2023-06-05",
    });
  }
  return result;
}

function generateGurus(): User[] {
  return schools.map((school, i) => ({
    id: `user-guru-${i + 1}`,
    role: "GURU" as const,
    fullName: fullName(FIRST_NAMES[(i * 7) % FIRST_NAMES.length], LAST_NAMES[(i * 5) % LAST_NAMES.length]),
    email: `guru.${school.shortName.toLowerCase()}@example.com`,
    mobileNumber: `+91 90000 300${10 + i}`,
    password: MOCK_PASSWORD,
    status: "ACTIVE" as const,
    createdAt: school.createdAt,
  }));
}

const generatedStudents = generateStudents(34);
const generatedGurus = generateGurus();

generatedGurus[0] = demoGuru;

export const inactiveGuru: User = {
  id: "user-guru-extra-inactive",
  role: "GURU",
  fullName: "Subramaniam Rao",
  email: "guru.reserve@example.com",
  mobileNumber: "+91 90000 30099",
  password: MOCK_PASSWORD,
  status: "INACTIVE",
  createdAt: "2022-02-01",
};

export const students: User[] = [demoStudent, ...generatedStudents];
export const gurus: User[] = [...generatedGurus, inactiveGuru];
export const admins: User[] = [demoAdmin];

export const users: User[] = [...students, ...gurus, ...admins];

export const studentBatchAssignment = new Map<string, string>();
students.forEach((student, i) => {
  if (student.id === demoStudent.id) {
    studentBatchAssignment.set(student.id, batches[0].id);
    return;
  }
  const batch = batches[i % batches.length];
  studentBatchAssignment.set(student.id, batch.id);
});
