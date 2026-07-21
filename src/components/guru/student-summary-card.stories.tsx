import type { Meta, StoryObj } from "@storybook/nextjs";
import type { GuruStudentProgressRow } from "@/features/progress/hooks";
import { StudentSummaryCard } from "./student-summary-card";

const meta: Meta<typeof StudentSummaryCard> = {
  title: "Guru/StudentSummaryCard",
  component: StudentSummaryCard,
  parameters: {
    layout: "padded",
    nextjs: { appDirectory: true },
  },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof StudentSummaryCard>;

const baseRow: GuruStudentProgressRow = {
  student: {
    id: "user-student-demo",
    role: "STUDENT",
    fullName: "Ravi Krishnan",
    email: "student@example.com",
    mobileNumber: "+91 90000 20001",
    status: "ACTIVE",
    createdAt: "2023-06-05",
  },
  batchId: "batch-school-1-1",
  batchName: "Morning Batch 2023-2025",
  totalClasses: 40,
  watched: 18,
  attendedInPerson: 6,
  pending: 16,
  percentage: 60,
  completionStatus: "IN_PROGRESS",
  lastActivityDate: "2024-03-01",
};

export const InProgress: Story = { args: { row: baseRow } };

export const NotStarted: Story = {
  args: {
    row: { ...baseRow, watched: 0, attendedInPerson: 0, pending: 40, percentage: 0, completionStatus: "NOT_STARTED", lastActivityDate: null },
  },
};

export const Completed: Story = {
  args: {
    row: { ...baseRow, watched: 30, attendedInPerson: 10, pending: 0, percentage: 100, completionStatus: "COMPLETED" },
  },
};
