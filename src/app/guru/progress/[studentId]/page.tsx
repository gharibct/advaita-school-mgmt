"use client";

import { use } from "react";
import { StudentProgressDetail } from "@/components/shared/student-progress-detail";

export default function GuruStudentProgressDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = use(params);
  return <StudentProgressDetail studentId={studentId} backHref="/guru/progress" backLabel="Back to Student Progress" />;
}
