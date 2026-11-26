import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { VitragaMagneticLogo } from './VitragaMagneticLogo';
import logoCanvasSource from './VitragaMagneticLogo.tsx?raw';
import brandLogoSource from '@/components/brand/Logo.tsx?raw';

const meta = {
  title: 'Components/Patterns/VitragaMagneticLogo',
  component: VitragaMagneticLogo,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    sourceCode: {
      files: [
        {
          name: 'VitragaMagneticLogo.tsx',
          path: 'src/components/patterns/VitragaMagneticLogo/VitragaMagneticLogo.tsx',
          code: logoCanvasSource,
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
          'Interactive 3D-perspective magnetic particle Vitraga logo from the Hero right quadrant. Hover to deflect particles with a cosine magnetic field, or click to trigger a radial pulse.',
      },
    },
  },
  args: {
    scrollVanish: false,
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[600px] mx-auto flex items-center justify-center">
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
