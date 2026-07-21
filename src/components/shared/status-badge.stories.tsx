import type { Meta, StoryObj } from "@storybook/nextjs";
import { StatusBadge, type StatusBadgeValue } from "./status-badge";

const meta: Meta<typeof StatusBadge> = {
  title: "Shared/StatusBadge",
  component: StatusBadge,
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof StatusBadge>;

export const NotStarted: Story = { args: { status: "NOT_STARTED" } };
export const InProgress: Story = { args: { status: "IN_PROGRESS" } };
export const Watched: Story = { args: { status: "WATCHED" } };
export const AttendedInPerson: Story = { args: { status: "ATTENDED_IN_PERSON" } };
export const Completed: Story = { args: { status: "COMPLETED" } };
export const Open: Story = { args: { status: "OPEN" } };
export const Answered: Story = { args: { status: "ANSWERED" } };
export const Closed: Story = { args: { status: "CLOSED" } };
export const Public: Story = { args: { status: "PUBLIC" } };
export const Private: Story = { args: { status: "PRIVATE" } };

const ALL_STATUSES: StatusBadgeValue[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "WATCHED",
  "ATTENDED_IN_PERSON",
  "COMPLETED",
  "OPEN",
  "ANSWERED",
  "CLOSED",
  "ACTIVE",
  "INACTIVE",
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
  "PUBLIC",
  "PRIVATE",
];

export const AllVariants: Story = {
  render: () => (
    <div className="flex max-w-md flex-wrap gap-2">
      {ALL_STATUSES.map((status) => (
        <StatusBadge key={status} status={status} />
      ))}
    </div>
  ),
};
