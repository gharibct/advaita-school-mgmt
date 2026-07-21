import type { Meta, StoryObj } from "@storybook/nextjs";
import { BookOpen } from "lucide-react";
import { EmptyState } from "./empty-state";

const meta: Meta<typeof EmptyState> = {
  title: "Shared/EmptyState",
  component: EmptyState,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: "No courses yet",
    description: "Courses assigned to your batch will appear here once available.",
  },
};

export const WithIcon: Story = {
  args: {
    icon: BookOpen,
    title: "No courses assigned yet",
    description: "Your Guru or Admin will assign courses to your batch.",
  },
};

export const WithAction: Story = {
  args: {
    icon: BookOpen,
    title: "No schools yet",
    description: "Add your first school to get started.",
    actionLabel: "Add School",
    onAction: () => alert("Add School clicked"),
  },
};
