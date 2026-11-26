import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CATEGORIES = ['primitives', 'forms', 'feedback', 'layout', 'patterns'];

const [, , rawName, rawCategory = 'primitives'] = process.argv;

if (!rawName || !/^[A-Z][A-Za-z0-9]*$/.test(rawName)) {
  console.error('Usage: npm run new:component <PascalCaseName> [category]');
  console.error(`Categories: ${CATEGORIES.join(', ')}`);
  process.exit(1);
}

const category = rawCategory.toLowerCase();
if (!CATEGORIES.includes(category)) {
  console.error(`Invalid category "${rawCategory}". Choose one of: ${CATEGORIES.join(', ')}`);
  process.exit(1);
}

const dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(dirname, '..');
const componentDir = path.join(rootDir, 'src', 'components', category, rawName);

if (fs.existsSync(componentDir)) {
  console.error(`Component "${rawName}" already exists at ${componentDir}`);
  process.exit(1);
}

fs.mkdirSync(componentDir, { recursive: true });

const categoryTitle = category.charAt(0).toUpperCase() + category.slice(1);

const componentTsx = `import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface ${rawName}Props extends HTMLAttributes<HTMLDivElement> {
  /** Ref forwarded to the root element. */
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * ${rawName} component.
 */
export function ${rawName}({ className, children, ref, ...props }: ${rawName}Props) {
  return (
    <div
      ref={ref}
      className={cn('rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 text-[var(--text-primary)]', className)}
      {...props}
    >
      {children}
    </div>
  );
}
`;

const storiesTsx = `import type { Meta, StoryObj } from '@storybook/react-vite';
import { ${rawName} } from './${rawName}';
import componentSource from './${rawName}.tsx?raw';

const meta = {
  title: 'Components/${categoryTitle}/${rawName}',
  component: ${rawName},
  tags: ['autodocs'],
  parameters: {
    sourceCode: {
      files: [
        {
          name: '${rawName}.tsx',
          path: 'src/components/${category}/${rawName}/${rawName}.tsx',
          code: componentSource,
        },
      ],
    },
  },
  args: {
    children: '${rawName} content',
  },
} satisfies Meta<typeof ${rawName}>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
`;

const indexTs = `export { ${rawName}, type ${rawName}Props } from './${rawName}';
`;

fs.writeFileSync(path.join(componentDir, `${rawName}.tsx`), componentTsx, 'utf8');
fs.writeFileSync(path.join(componentDir, `${rawName}.stories.tsx`), storiesTsx, 'utf8');
fs.writeFileSync(path.join(componentDir, 'index.ts'), indexTs, 'utf8');

const barrelPath = path.join(rootDir, 'src', 'index.ts');
const exportLine = `export { ${rawName}, type ${rawName}Props } from './components/${category}/${rawName}';\n`;
const currentBarrel = fs.existsSync(barrelPath) ? fs.readFileSync(barrelPath, 'utf8') : '';
if (!currentBarrel.includes(exportLine)) {
  fs.writeFileSync(barrelPath, currentBarrel + exportLine, 'utf8');
}

console.log(`Created ${rawName} at src/components/${category}/${rawName}/`);
