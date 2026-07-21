import type { Batch } from "@/types";
import { schools } from "./schools";

const BATCH_TEMPLATES = [
  { label: "Morning Batch", startYear: 2023, monthsSpan: 24 },
  { label: "Evening Batch", startYear: 2024, monthsSpan: 18 },
  { label: "Weekend Batch", startYear: 2022, monthsSpan: 36 },
];

export const batches: Batch[] = schools.flatMap((school, schoolIndex) => {
  const count = 2 + (schoolIndex % 2);
  return Array.from({ length: count }).map((_, i) => {
    const template = BATCH_TEMPLATES[i % BATCH_TEMPLATES.length];
    const startDate = new Date(template.startYear, 5, 1);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + template.monthsSpan);
    const endYear = endDate.getFullYear();
    return {
      id: `batch-${school.id}-${i + 1}`,
      schoolId: school.id,
      name: `${template.label} ${template.startYear}-${endYear}`,
      startYear: template.startYear,
      endYear,
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
      description: `${template.label} for students enrolled at ${school.shortName}, running from ${template.startYear} to ${endYear}.`,
      status: i === count - 1 && schoolIndex === 4 ? "INACTIVE" : "ACTIVE",
      createdAt: startDate.toISOString().slice(0, 10),
    };
  });
});
