import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { VitragaMagneticLogo } from './VitragaMagneticLogo';

const meta = {
  title: 'Components/Patterns/VitragaMagneticLogo',
  component: VitragaMagneticLogo,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Interactive 3D-perspective magnetic particle Vitraga logo from the Hero right quadrant. Hover to deflect particles with a cosine magnetic field, or click to trigger a radial pulse.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(90vw,640px)] flex items-center justify-center">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof VitragaMagneticLogo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const logoCanvas = canvas.getByRole('img', {
      name: /interactive magnetic particle vitraga logo/i,
    });
    await expect(logoCanvas).toBeVisible();
    await expect(logoCanvas.getBoundingClientRect().width).toBeGreaterThan(0);
    await userEvent.click(logoCanvas);
  },
};

export const Compact: Story = {
  args: {
    className: '!h-[360px] !max-w-[360px]',
  },
};
