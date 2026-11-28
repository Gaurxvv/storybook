import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ScaleUpCity } from './ScaleUp';
import scaleUpSource from './ScaleUp.tsx?raw';

const meta = {
  title: 'Components/Patterns/ScaleUp',
  component: ScaleUpCity,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    sourceCode: {
      dependencies: ['gsap', '@gsap/react'],
      files: [
        {
          name: 'ScaleUp.tsx',
          path: 'src/components/patterns/ScaleUp/ScaleUp.tsx',
          code: scaleUpSource,
        },
      ],
    },
    docs: {
      description: {
        component:
          'Isometric 5×5 block city animation powered by GSAP. Exports `ScaleUpCity` (standalone animated SVG controlled by `stage` 0–3) and `ScaleUp` (the full scroll-scrubbed growth section).',
      },
    },
  },
  args: {
    stage: 2,
  },
  argTypes: {
    stage: {
      control: { type: 'range', min: 0, max: 3, step: 1 },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[460px] mx-auto py-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScaleUpCity>;

export default meta;
type Story = StoryObj<typeof meta>;

function AutoCycleScaleUp() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStage((prev) => (prev + 1) % 4);
    }, 1500);
    return () => clearInterval(id);
  }, []);

  return <ScaleUpCity stage={stage} />;
}

export const Default: Story = {
  render: () => <AutoCycleScaleUp />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const svg = canvas.getByRole('img', {
      name: /isometric scaling block city/i,
    });
    await expect(svg).toBeVisible();
  },
};

export const Controlled: Story = {
  args: {
    stage: 2,
  },
};
