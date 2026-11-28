import type { Preview } from '@storybook/react-vite';
import {
  Controls,
  Description,
  DocsContainer,
  type DocsContainerProps,
  Primary,
  Stories,
  Subtitle,
  Title,
} from '@storybook/addon-docs/blocks';
import { useDarkMode } from 'storybook-dark-mode';
import { vitragaDarkTheme, vitragaLightTheme } from './theme';
import { ComponentSource } from './ComponentSource';
import '../src/styles/globals.css';

function ThemedDocsContainer(props: DocsContainerProps) {
  const isDark = useDarkMode();
  return (
    <DocsContainer
      {...props}
      theme={isDark ? vitragaDarkTheme : vitragaLightTheme}
    />
  );
}

const preview: Preview = {
  parameters: {
    layout: 'centered',
    darkMode: {
      stylePreview: true,
      darkClass: 'dark',
      lightClass: 'light',
      dark: vitragaDarkTheme,
      light: vitragaLightTheme,
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      container: ThemedDocsContainer,
      canvas: {
        sourceState: 'none',
      },
      page: () => (
        <>
          <Title />
          <Subtitle />
          <Description />
          <Primary />
          <Controls />
          <ComponentSource />
          <Stories />
        </>
      ),
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Introduction',
          ['Welcome', 'Design Tokens', 'Contributing'],
          'Components',
          '*',
        ],
      },
    },
    a11y: {
      test: 'todo',
    },
  },
};

export default preview;
