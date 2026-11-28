import { addons } from 'storybook/manager-api';
import { vitragaLightTheme } from './theme';

const DARK_MODE_EVENT = 'DARK_MODE';
const UPDATE_DARK_MODE_EVENT = 'UPDATE_DARK_MODE';
const STORAGE_KEY = 'sb-addon-themes-3';

const SUN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';

const MOON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

addons.setConfig({
  theme: vitragaLightTheme,
});

if (typeof document !== 'undefined') {
  const styleId = 'vitraga-manager-theme-transitions';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      #root, #root > div, nav, main, header {
        transition: background-color 250ms ease, color 250ms ease, border-color 250ms ease;
      }
      button[aria-label*="Change theme to" i],
      button[title*="Change theme to" i] {
        display: none !important;
      }
      #vitraga-sidebar-theme-toggle svg {
        transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease;
      }
      #vitraga-sidebar-theme-toggle:active svg {
        transform: rotate(35deg) scale(0.88);
      }
    `;
    document.head.appendChild(style);
  }

  let isDark = false;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) isDark = JSON.parse(saved)?.current === 'dark';
  } catch {
    // ignore storage errors
  }

  const updateButtonAppearance = (btn: HTMLButtonElement) => {
    btn.innerHTML = isDark ? SUN_SVG : MOON_SVG;
    btn.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    btn.setAttribute('aria-label', btn.title);
    btn.style.color = isDark ? '#e4e4e7' : '#475569';
  };

  const ensureSidebarToggle = () => {
    if (document.getElementById('vitraga-sidebar-theme-toggle')) return;

    const brandLink = document.querySelector('a[title="Vitraga UI"]');
    const brandContainer = brandLink?.parentElement;
    const outerHeader = brandContainer?.parentElement;
    if (!brandContainer || !outerHeader) return;

    const btn = document.createElement('button');
    btn.id = 'vitraga-sidebar-theme-toggle';
    btn.type = 'button';
    btn.style.cssText =
      'display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:6px;border:none;background:transparent;cursor:pointer;margin-left:auto;margin-right:4px;flex-shrink:0;transition:background-color 200ms ease, color 200ms ease;';

    btn.addEventListener('mouseenter', () => {
      btn.style.background = 'rgba(2, 101, 255, 0.12)';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.background = 'transparent';
    });
    btn.addEventListener('click', () => {
      const hiddenToolBtn = document.querySelector(
        'button[aria-label*="Change theme to" i], button[title*="Change theme to" i]',
      ) as HTMLButtonElement | null;
      if (hiddenToolBtn) {
        hiddenToolBtn.click();
      } else {
        addons.getChannel().emit(UPDATE_DARK_MODE_EVENT);
      }
    });

    updateButtonAppearance(btn);

    const settingsNode = brandContainer.nextElementSibling;
    if (settingsNode) {
      outerHeader.insertBefore(btn, settingsNode);
    } else {
      outerHeader.appendChild(btn);
    }
  };

  addons.getChannel().on(DARK_MODE_EVENT, (dark: boolean) => {
    isDark = Boolean(dark);
    const btn = document.getElementById(
      'vitraga-sidebar-theme-toggle',
    ) as HTMLButtonElement | null;
    if (btn) updateButtonAppearance(btn);
  });

  const startObserver = () => {
    const target = document.body ?? document.documentElement;
    if (!target) return;
    const observer = new MutationObserver(() => {
      ensureSidebarToggle();
    });
    observer.observe(target, { childList: true, subtree: true });
    ensureSidebarToggle();
  };

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', startObserver, { once: true });
  } else {
    startObserver();
  }
}
