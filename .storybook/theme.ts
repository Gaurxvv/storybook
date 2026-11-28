import { create } from 'storybook/theming';
import { VITRAGA_SVG_PATH } from '../src/components/brand/Logo';

function makeBrandImage(textColor: string, markColor: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="142" height="28" viewBox="0 0 142 28" fill="none"><svg x="0" y="2" width="24" height="24" viewBox="0 0 226 226"><path fill-rule="evenodd" clip-rule="evenodd" d="${VITRAGA_SVG_PATH}" fill="${markColor}"/></svg><text x="34" y="20" fill="${textColor}" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="16" font-weight="700" letter-spacing="1.4">VITRAGA</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const vitragaLightTheme = create({
  base: 'light',
  brandTitle: 'Vitraga UI',
  brandUrl: './',
  brandImage: makeBrandImage('#0a2a57', '#0265FF'),
  colorPrimary: '#0265FF',
  colorSecondary: '#0265FF',
  appBg: '#f8fafc',
  appContentBg: '#ffffff',
  appPreviewBg: '#ffffff',
  appBorderColor: '#e2e8f0',
  textColor: '#0a2a57',
  textInverseColor: '#ffffff',
  barTextColor: '#475569',
  barSelectedColor: '#0265FF',
  barHoverColor: '#0265FF',
  barBg: '#ffffff',
});

export const vitragaDarkTheme = create({
  base: 'dark',
  brandTitle: 'Vitraga UI',
  brandUrl: './',
  brandImage: makeBrandImage('#ffffff', '#2b7fff'),
  colorPrimary: '#2b7fff',
  colorSecondary: '#0265FF',
  appBg: '#09090b',
  appContentBg: '#18181b',
  appPreviewBg: '#09090b',
  appBorderColor: '#27272a',
  textColor: '#f8fafc',
  textInverseColor: '#09090b',
  barTextColor: '#a1a1aa',
  barSelectedColor: '#2b7fff',
  barHoverColor: '#2b7fff',
  barBg: '#18181b',
});
