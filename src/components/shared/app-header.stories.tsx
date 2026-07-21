import type { Meta, StoryObj } from "@storybook/nextjs";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppHeader } from "./app-header";

const meta: Meta<typeof AppHeader> = {
  title: "Shared/AppHeader",
  component: AppHeader,
  parameters: { layout: "fullscreen" },
  decorators: [(Story) => <div className="mx-auto max-w-md border border-border"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof AppHeader>;

export const Simple: Story = {
  args: { title: "Vedanta Learning" },
};

export const WithBack: Story = {
  args: { title: "Class Details", showBack: true },
};

export const WithAction: Story = {
  args: {
    title: "Vedanta Learning",
    rightSlot: (
      <Button variant="ghost" size="touch-icon" aria-label="Settings">
        <Settings2 className="h-5 w-5" />
      </Button>
    ),
  },
};
