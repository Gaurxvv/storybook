import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { PinwheelField } from './PinwheelField';
import pinwheelFieldSource from './PinwheelField.tsx?raw';
import brandLogoSource from '@/components/brand/Logo.tsx?raw';

const meta = {
  title: 'Components/Patterns/PinwheelField',
  component: PinwheelField,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    sourceCode: {
      files: [
        {
          name: 'PinwheelField.tsx',
          path: 'src/components/patterns/PinwheelField/PinwheelField.tsx',
          code: pinwheelFieldSource,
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
          'Interactive footer field of Vitraga pinwheel marks. Marks turn toward the pointer, grow and turn solid near the cursor, and ripple with a gentle wave.',
      },
    },
  },
  args: {
    fillColor: '#ffffff',
  },
  argTypes: {
    fillColor: {
      control: 'color',
    },
  },
} satisfies Meta<typeof PinwheelField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="w-full h-[360px] bg-[#1a6ae8] overflow-hidden">
      <PinwheelField {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('img', {
      name: /interactive vitraga pinwheel field/i,
    });
    await expect(field).toBeVisible();
    await expect(field.getBoundingClientRect().width).toBeGreaterThan(0);
  },
};

export const Compact: Story = {
  render: (args) => (
    <div className="w-full h-[220px] bg-[#1a6ae8] overflow-hidden">
      <PinwheelField {...args} />
    </div>
  ),
};
