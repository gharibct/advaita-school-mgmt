import type { Meta, StoryObj } from "@storybook/nextjs";
import { YouTubePlayer } from "./youtube-player";

const meta: Meta<typeof YouTubePlayer> = {
  title: "Shared/YouTubePlayer",
  component: YouTubePlayer,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-xl"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof YouTubePlayer>;

export const Default: Story = {
  args: {
    videoId: "aqz-KE-bpKQ",
    title: "Chapter 1: Introduction and Invocation",
  },
};
