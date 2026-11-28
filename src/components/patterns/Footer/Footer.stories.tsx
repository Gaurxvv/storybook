import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Footer } from './Footer';
import footerSource from './Footer.tsx?raw';

const meta = {
  title: 'Components/Patterns/Footer',
  component: Footer,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    sourceCode: {
      dependencies: ['gsap', '@gsap/react'],
      files: [
        {
          name: 'Footer.tsx',
          path: 'src/components/patterns/Footer/Footer.tsx',
          code: footerSource,
        },
      ],
    },
    docs: {
      description: {
        component:
          'Frosted glass Footer over an isometric blueprint background with pointer-reactive parallax tilt.',
      },
    },
  },
  args: {
    preview: true,
  },
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(/production software at 10x speed/i),
    ).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: /hello@vitraga.com/i }),
    ).toBeVisible();
  },
};
