import type { Meta, StoryObj } from "@storybook/nextjs";
import { Users, TrendingUp, BookOpen } from "lucide-react";
import { DashboardMetricCard } from "./dashboard-metric-card";

const meta: Meta<typeof DashboardMetricCard> = {
  title: "Shared/DashboardMetricCard",
  component: DashboardMetricCard,
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof DashboardMetricCard>;

export const Default: Story = {
  args: { label: "Students", value: 132, icon: Users },
};

export const WithHelpText: Story = {
  args: { label: "Avg. Completion", value: "68%", icon: TrendingUp, helpText: "Across all active batches" },
};

export const WithoutIcon: Story = {
  args: { label: "Courses", value: 42 },
};

export const Row: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      <DashboardMetricCard label="Schools" value={5} icon={BookOpen} />
      <DashboardMetricCard label="Students" value={132} icon={Users} />
      <DashboardMetricCard label="Avg. Completion" value="68%" icon={TrendingUp} />
    </div>
  ),
};
