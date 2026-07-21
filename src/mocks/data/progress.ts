import type { ClassProgressStatus, StudentClassProgress } from "@/types";
import { classes } from "./classes";
import { courses } from "./courses";
import { studentBatchMappings } from "./mappings";
import { createRng } from "./seed";

const rng = createRng(404);

let counter = 0;

export const studentClassProgress: StudentClassProgress[] = studentBatchMappings.flatMap(
  (mapping, studentIndex) => {
    const batchCourses = courses.filter((c) => c.batchId === mapping.batchId);
    const batchClassIds = new Set(
      classes.filter((c) => batchCourses.some((course) => course.id === c.courseId)).map((c) => c.id)
    );
    const relevantClasses = classes.filter((c) => batchClassIds.has(c.id));

    const completionProfile = studentIndex % 5;
    const completionRatio = [0, 0.25, 0.5, 0.75, 1][completionProfile];

    return relevantClasses.map((cls) => {
      counter += 1;
      const shouldProgress = rng() < completionRatio;
      let status: ClassProgressStatus = "NOT_STARTED";
      if (shouldProgress) {
        status = rng() < 0.6 ? "WATCHED" : "ATTENDED_IN_PERSON";
      }
      return {
        id: `progress-${counter}`,
        studentId: mapping.studentId,
        classId: cls.id,
        courseId: cls.courseId,
        status,
        updatedAt: cls.classDate,
      };
    });
  }
);
