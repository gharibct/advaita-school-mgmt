"use client";

import { use } from "react";
import { StudentProgressDetail } from "@/components/shared/student-progress-detail";

export default function AdminStudentProgressPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = use(params);
  return <StudentProgressDetail studentId={studentId} backHref="/admin/students" backLabel="Back to Students" />;
}
