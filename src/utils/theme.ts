import type { ThemeSettings } from '../types/ranks';

const MILITARY_PALETTES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--md-surface': '#111511',
    '--md-surface-container-low': '#171C16',
    '--md-surface-container': '#1D231C',
    '--md-surface-container-high': '#262E24',
    '--md-on-surface': '#ECEEE8',
    '--md-on-surface-variant': '#AEB5A8',
    '--md-outline': '#4A5446',
    '--md-outline-variant': '#30382D',
    '--md-primary': '#D4AF5A',
    '--md-on-primary': '#181A12',
    '--md-primary-container': '#363D26',
    '--md-on-primary-container': '#EFE3B8',
    '--md-secondary-container': '#2C3529',
    '--md-on-secondary-container': '#DCE2D7',
  },
  light: {
    '--md-surface': '#F2F1EA',
    '--md-surface-container-low': '#E9E7DC',
    '--md-surface-container': '#FAF9F4',
    '--md-surface-container-high': '#DFDDD0',
    '--md-on-surface': '#1C211A',
    '--md-on-surface-variant': '#4D5549',
    '--md-outline': '#9EA495',
    '--md-outline-variant': '#CECEC2',
    '--md-primary': '#3D4F2F',
    '--md-on-primary': '#FAF9F4',
    '--md-primary-container': '#D8DEC9',
    '--md-on-primary-container': '#1F2918',
    '--md-secondary-container': '#E3E1D4',
    '--md-on-secondary-container': '#2A3025',
  },
};

export function applyMilitaryTheme(settings: ThemeSettings): void {
  const root = document.documentElement;
  const isDark = settings.mode === 'dark';

  root.classList.toggle('dark', isDark);

  const vars = MILITARY_PALETTES[settings.mode];
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', vars['--md-surface']);
  }
}
