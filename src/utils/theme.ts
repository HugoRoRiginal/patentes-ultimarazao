const DARK_MILITARY_PALETTE: Record<string, string> = {
  '--md-surface': '#263526',
  '--md-surface-container-low': '#2C3D2C',
  '--md-surface-container': '#324532',
  '--md-surface-container-high': '#3B513B',
  '--md-on-surface': '#F3F6EE',
  '--md-on-surface-variant': '#CBD5C3',
  '--md-outline': '#667D63',
  '--md-outline-variant': '#465B44',
  '--md-primary': '#F0C94B',
  '--md-on-primary': '#1B2418',
  '--md-primary-container': '#485934',
  '--md-on-primary-container': '#F7EBC0',
  '--md-secondary-container': '#3E523B',
  '--md-on-secondary-container': '#E6ECE1',
};

export function applyMilitaryTheme(): void {
  const root = document.documentElement;
  root.classList.add('dark');

  for (const [key, value] of Object.entries(DARK_MILITARY_PALETTE)) {
    root.style.setProperty(key, value);
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', DARK_MILITARY_PALETTE['--md-surface']);
  }
}
