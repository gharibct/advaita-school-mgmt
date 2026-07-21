import type { Batch } from "@/types";
import { schools } from "./schools";

const BATCH_TEMPLATES = [
  { label: "Morning Batch", startYear: 2023, durationYears: 2 },
  { label: "Evening Batch", startYear: 2024, durationYears: 2 },
  { label: "Weekend Batch", startYear: 2022, durationYears: 3 },
];

export const batches: Batch[] = schools.flatMap((school, schoolIndex) => {
  const count = 2 + (schoolIndex % 2);
  return Array.from({ length: count }).map((_, i) => {
    const template = BATCH_TEMPLATES[i % BATCH_TEMPLATES.length];
    const startDate = new Date(template.startYear, 5, 1);
    const endYear = template.startYear + template.durationYears;
    return {
      id: `batch-${school.id}-${i + 1}`,
      schoolId: school.id,
      name: `${template.label} ${template.startYear}-${endYear}`,
      startDate: startDate.toISOString().slice(0, 10),
      durationYears: template.durationYears,
      description: `${template.label} for students enrolled at ${school.shortName}, running from ${template.startYear} to ${endYear}.`,
      status: i === count - 1 && schoolIndex === 4 ? "INACTIVE" : "ACTIVE",
      createdAt: startDate.toISOString().slice(0, 10),
    };
  });
});
