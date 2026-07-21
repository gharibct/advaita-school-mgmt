import type { Meta, StoryObj } from "@storybook/nextjs";
import { MobileBottomNav } from "./mobile-bottom-nav";

const meta: Meta<typeof MobileBottomNav> = {
  title: "Student/MobileBottomNav",
  component: MobileBottomNav,
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true, navigation: { pathname: "/student/home" } },
  },
  decorators: [(Story) => <div className="mx-auto max-w-md border border-border"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof MobileBottomNav>;

export const Default: Story = {};
