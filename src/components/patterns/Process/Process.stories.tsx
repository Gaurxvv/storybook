import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Process } from './Process';
import processSource from './Process.tsx?raw';

const meta = {
  title: 'Components/Patterns/Process',
  component: Process,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    sourceCode: {
      dependencies: ['gsap', '@gsap/react'],
      files: [
        {
          name: 'Process.tsx',
          path: 'src/components/patterns/Process/Process.tsx',
          code: processSource,
        },
      ],
    },
    docs: {
      description: {
        component:
          'Split-card isometric artwork section powered by GSAP. The three joined panels narrow, separate, and flip in 3D to reveal the process pillars.',
      },
    },
  },
  args: {
    heading: 'Three pillars, one release.',
    subtitle:
      'How every Vitraga project runs, from the first call to the day you own it.',
    artworkTitle: 'One brief, one team, one release',
    autoPlay: true,
  },
} satisfies Meta<typeof Process>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('#process')).toBeInTheDocument();
    await expect(
      canvas.getByRole('heading', { name: /workflow/i }),
    ).toBeInTheDocument();
  },
};
