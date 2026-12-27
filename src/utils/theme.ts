const DARK_MILITARY_PALETTE: Record<string, string> = {
  '--md-surface': '#1E3448',
  '--md-surface-container-low': '#233B52',
  '--md-surface-container': '#27425B',
  '--md-surface-container-high': '#31516F',
  '--md-on-surface': '#F0F5FA',
  '--md-on-surface-variant': '#C3D4E4',
  '--md-outline': '#5B9BD5',
  '--md-outline-variant': '#3D5C78',
  '--md-primary': '#F0C94B',
  '--md-on-primary': '#162433',
  '--md-primary-container': '#365D82',
  '--md-on-primary-container': '#F7EBC0',
  '--md-secondary-container': '#2F4D69',
  '--md-on-secondary-container': '#E4EEF7',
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
