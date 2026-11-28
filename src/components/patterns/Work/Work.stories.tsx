import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CaseStudyTabs } from './Work';
import workSource from './Work.tsx?raw';

const meta = {
  title: 'Components/Patterns/Work',
  component: CaseStudyTabs,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    sourceCode: {
      files: [
        {
          name: 'Work.tsx',
          path: 'src/components/patterns/Work/Work.tsx',
          code: workSource,
        },
      ],
    },
    docs: {
      description: {
        component:
          'Folder-tabbed case study showcase (`CaseStudyTabs` + sticky-scroll `Work`) from `vitraga.com`. Click any numbered folder tab to switch case studies.',
      },
    },
  },
  args: {
    initialIndex: 0,
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[1040px] mx-auto py-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CaseStudyTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('heading', { name: /ndis management system/i }),
    ).toBeVisible();

    const aiTab = canvas.getByRole('tab', { name: /02\s*ai/i });
    await userEvent.click(aiTab);
    await expect(
      canvas.getByRole('heading', { name: /ai image compositor/i }),
    ).toBeVisible();
  },
};
