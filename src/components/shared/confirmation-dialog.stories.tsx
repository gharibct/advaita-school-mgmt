import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "./confirmation-dialog";

const meta: Meta<typeof ConfirmationDialog> = {
  title: "Shared/ConfirmationDialog",
  component: ConfirmationDialog,
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof ConfirmationDialog>;

export const Destructive: Story = {
  render: () => {
    function DestructiveDemo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button variant="destructive" onClick={() => setOpen(true)}>
            Delete Question
          </Button>
          <ConfirmationDialog
            open={open}
            onOpenChange={setOpen}
            title="Delete this question?"
            description="This will permanently remove the question and its answer. This action cannot be undone."
            confirmLabel="Delete"
            destructive
            onConfirm={() => setOpen(false)}
          />
        </>
      );
    }
    return <DestructiveDemo />;
  },
};

export const Standard: Story = {
  render: () => {
    function StandardDemo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Change Status</Button>
          <ConfirmationDialog
            open={open}
            onOpenChange={setOpen}
            title="Mark this batch as inactive?"
            description="Students will no longer see this batch as active."
            confirmLabel="Confirm"
            onConfirm={() => setOpen(false)}
          />
        </>
      );
    }
    return <StandardDemo />;
  },
};
