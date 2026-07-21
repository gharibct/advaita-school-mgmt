import type { Meta, StoryObj } from "@storybook/nextjs";
import { courses } from "@/mocks/data/courses";
import { CourseCard } from "./course-card";

const meta: Meta<typeof CourseCard> = {
  title: "Student/CourseCard",
  component: CourseCard,
  parameters: {
    layout: "padded",
    nextjs: { appDirectory: true },
  },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof CourseCard>;

export const NotStarted: Story = {
  args: { course: courses[0], total: 12, completed: 0, percentage: 0, completionStatus: "NOT_STARTED" },
};

export const InProgress: Story = {
  args: { course: courses[1], total: 12, completed: 5, percentage: 42, completionStatus: "IN_PROGRESS" },
};

export const Completed: Story = {
  args: { course: courses[2], total: 10, completed: 10, percentage: 100, completionStatus: "COMPLETED" },
};
