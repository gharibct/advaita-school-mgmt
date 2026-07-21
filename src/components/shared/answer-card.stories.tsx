import type { Meta, StoryObj } from "@storybook/nextjs";
import { AnswerCard } from "./answer-card";

const meta: Meta<typeof AnswerCard> = {
  title: "Shared/AnswerCard",
  component: AnswerCard,
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="max-w-lg"><Story /></div>],
};
export default meta;

type Story = StoryObj<typeof AnswerCard>;

export const Default: Story = {
  args: {
    answerText:
      "This point refers to steady, sincere effort in study combined with reflection. Please continue attending classes regularly and revisit this portion after a few days.",
    guruName: "Guru Chandrasekaran",
    answeredAt: "2024-02-01",
  },
};
