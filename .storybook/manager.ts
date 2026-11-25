import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

const vitragaLightTheme = create({
  base: 'light',
  brandTitle: 'Vitraga UI',
  brandUrl: '/',
  colorPrimary: '#18181b',
  colorSecondary: '#3f3f46',
  appBg: '#fafafa',
  appContentBg: '#ffffff',
  appPreviewBg: '#ffffff',
  appBorderColor: '#e4e4e7',
  textColor: '#18181b',
  textInverseColor: '#ffffff',
  barTextColor: '#52525b',
  barSelectedColor: '#18181b',
  barBg: '#ffffff',
});

addons.setConfig({
  theme: vitragaLightTheme,
});
