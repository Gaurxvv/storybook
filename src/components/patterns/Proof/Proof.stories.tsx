import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ReviewDeck } from './Proof';
import proofSource from './Proof.tsx?raw';

const meta = {
  title: 'Components/Patterns/Proof',
  component: ReviewDeck,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    sourceCode: {
      dependencies: ['gsap', '@gsap/react'],
      files: [
        {
          name: 'Proof.tsx',
          path: 'src/components/patterns/Proof/Proof.tsx',
          code: proofSource,
        },
      ],
    },
    docs: {
      description: {
        component:
          'Interactive stacked client review card deck (`ReviewDeck`). Click any card to advance through the testimonials.',
      },
    },
  },
  args: {
    initialIndex: 2,
  },
  decorators: [
    (Story) => (
      <div className="w-[min(90vw,680px)] mx-auto py-8 pb-20">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReviewDeck>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const activeQuote = canvas.getByText(/we brought them on for a complex project/i);
    await expect(activeQuote).toBeVisible();
    await userEvent.click(activeQuote);
    await expect(
      canvas.getByText(/delivering a great saas product/i),
    ).toBeVisible();
  },
};
