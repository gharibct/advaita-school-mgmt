import type { Meta, StoryObj } from "@storybook/nextjs";
import { ErrorState } from "./error-state";

const meta: Meta<typeof ErrorState> = {
  title: "Shared/ErrorState",
  component: ErrorState,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof ErrorState>;

export const Default: Story = {};

export const WithRetry: Story = {
  args: { onRetry: () => alert("Retrying...") },
};

export const CustomMessage: Story = {
  args: {
    title: "Could not load questions",
    description: "There was a problem loading the Q&A inbox. Please try again.",
    onRetry: () => alert("Retrying..."),
  },
};
