import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { MarkStack } from './MarkStack';
import markStackSource from './MarkStack.tsx?raw';
import brandLogoSource from '@/components/brand/Logo.tsx?raw';

const meta = {
  title: 'Components/Patterns/MarkStack',
  component: MarkStack,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    sourceCode: {
      dependencies: ['gsap', '@gsap/react'],
      files: [
        {
          name: 'MarkStack.tsx',
          path: 'src/components/patterns/MarkStack/MarkStack.tsx',
          code: markStackSource,
        },
        {
          name: 'Logo.tsx',
          path: 'src/components/brand/Logo.tsx',
          code: brandLogoSource,
        },
      ],
    },
    docs: {
      description: {
        component:
          'Isometric 9-layer extruded Vitraga mark (`B · Logo stack` from Hero) with continuous GSAP rotation, staggered layer entrance, and pointer-reactive tilt.',
      },
    },
  },
  args: {
    tone: 'blue',
    layers: 9,
  },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['blue', 'light'],
    },
    layers: {
      control: { type: 'range', min: 3, max: 14, step: 1 },
    },
  },
} satisfies Meta<typeof MarkStack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tone: 'blue',
    layers: 9,
  },
  decorators: [
    (Story) => (
      <div className="w-full h-[460px] bg-[#1a6ae8] flex items-center justify-center overflow-hidden p-6">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const svg = canvas.getByRole('img', {
      name: /isometric layered vitraga logo stack/i,
    });
    await expect(svg).toBeVisible();
  },
};

export const Light: Story = {
  args: {
    tone: 'light',
    layers: 9,
  },
  decorators: [
    (Story) => (
      <div className="w-full h-[460px] bg-white flex items-center justify-center overflow-hidden p-6">
        <Story />
      </div>
    ),
  ],
};
