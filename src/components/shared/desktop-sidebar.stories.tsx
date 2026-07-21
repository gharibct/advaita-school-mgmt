import type { Meta, StoryObj } from "@storybook/nextjs";
import { LayoutDashboard, Users, TrendingUp, MessageCircleQuestion, UserCircle } from "lucide-react";
import { DesktopSidebar } from "./desktop-sidebar";

const meta: Meta<typeof DesktopSidebar> = {
  title: "Shared/DesktopSidebar",
  component: DesktopSidebar,
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true, navigation: { pathname: "/guru/dashboard" } },
  },
  decorators: [(Story) => <div className="h-[600px]"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof DesktopSidebar>;

export const GuruNavigation: Story = {
  args: {
    orgLabel: "Vedanta Learning",
    roleLabel: "Guru",
    items: [
      { href: "/guru/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/guru/students", label: "Students", icon: Users },
      { href: "/guru/progress", label: "Progress", icon: TrendingUp },
      { href: "/guru/qna", label: "Q&A", icon: MessageCircleQuestion },
      { href: "/guru/profile", label: "Profile", icon: UserCircle },
    ],
  },
};
