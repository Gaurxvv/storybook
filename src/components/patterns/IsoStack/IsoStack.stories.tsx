import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { IsoStack, type IsoStackProps } from './IsoStack';
import isoStackSource from './IsoStack.tsx?raw';

const meta = {
  title: 'Components/Patterns/IsoStack',
  component: IsoStack,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    sourceCode: {
      dependencies: ['gsap', '@gsap/react'],
      files: [
        {
          name: 'IsoStack.tsx',
          path: 'src/components/patterns/IsoStack/IsoStack.tsx',
          code: isoStackSource,
        },
      ],
    },
    docs: {
      description: {
        component:
          'Isometric layered stack powered by GSAP. Each active step slides a new solid slab onto the top while lower slabs drop down into light blue outlines.',
      },
    },
  },
  args: {
    active: 3,
    count: 4,
  },
  argTypes: {
    active: {
      control: { type: 'range', min: 0, max: 3, step: 1 },
    },
    count: {
      control: { type: 'number', min: 1, max: 4, step: 1 },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[460px] mx-auto py-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof IsoStack>;

export default meta;
type Story = StoryObj<typeof meta>;

function AutoCycleIsoStack(args: IsoStackProps) {
  const [active, setActive] = useState(0);
  const total = args.count ?? 4;

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % total);
    }, 1800);
    return () => clearInterval(id);
  }, [total]);

  return <IsoStack {...args} active={active} />;
}

export const Default: Story = {
  render: (args) => <AutoCycleIsoStack {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const svg = canvas.getByRole('img', { name: /isometric stack of layers/i });
    await expect(svg).toBeVisible();
  },
};

export const Controlled: Story = {
  args: {
    active: 3,
    count: 4,
  },
};

export const FirstLayer: Story = {
  args: {
    active: 0,
    count: 4,
  },
};
