import { auditHandlers } from "./audit";
import { authHandlers } from "./auth";
import { batchHandlers } from "./batches";
import { classHandlers } from "./classes";
import { courseHandlers } from "./courses";
import { dashboardHandlers } from "./dashboard";
import { guruHandlers } from "./gurus";
import { progressHandlers } from "./progress";
import { questionHandlers } from "./questions";
import { reportHandlers } from "./reports";
import { schoolHandlers } from "./schools";
import { studentHandlers } from "./students";
import { videoHandlers } from "./videos";

export const handlers = [
  ...authHandlers,
  ...schoolHandlers,
  ...batchHandlers,
  ...courseHandlers,
  ...classHandlers,
  ...videoHandlers,
  ...studentHandlers,
  ...guruHandlers,
  ...progressHandlers,
  ...questionHandlers,
  ...dashboardHandlers,
  ...reportHandlers,
  ...auditHandlers,
];
