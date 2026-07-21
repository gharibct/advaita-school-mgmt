import type { Meta, StoryObj } from "@storybook/nextjs";
import { ProgressIndicator } from "./progress-indicator";

const meta: Meta<typeof ProgressIndicator> = {
  title: "Shared/ProgressIndicator",
  component: ProgressIndicator,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="w-80"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof ProgressIndicator>;

export const Default: Story = { args: { percentage: 62, label: "Course progress" } };
export const Empty: Story = { args: { percentage: 0, label: "Course progress" } };
export const Complete: Story = { args: { percentage: 100, label: "Course progress" } };
export const Small: Story = { args: { percentage: 40, label: "Overall completion", size: "sm" } };
export const HiddenLabel: Story = { args: { percentage: 75, hideLabel: true } };
