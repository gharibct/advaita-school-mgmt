import type { Meta, StoryObj } from "@storybook/nextjs";
import { classes } from "@/mocks/data/classes";
import { ClassCard } from "./class-card";

const meta: Meta<typeof ClassCard> = {
  title: "Student/ClassCard",
  component: ClassCard,
  parameters: {
    layout: "padded",
    nextjs: { appDirectory: true },
  },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof ClassCard>;

export const NotStarted: Story = {
  args: { cls: classes[0], status: "NOT_STARTED" },
};

export const Watched: Story = {
  args: { cls: classes[1], status: "WATCHED" },
};

export const AttendedInPerson: Story = {
  args: { cls: classes[2], status: "ATTENDED_IN_PERSON" },
};
