export type AppThemeMode = 'glass' | 'dark-glass' | 'classic' | 'skull' | 'newyear';

const DARK_MILITARY_PALETTE: Record<string, string> = {
  '--md-surface': '#26496B',
  '--md-surface-container-low': '#2D557A',
  '--md-surface-container': '#335F88',
  '--md-surface-container-high': '#3E709E',
  '--md-on-surface': '#F5F9FE',
  '--md-on-surface-variant': '#D2E3F3',
  '--md-outline': '#74B4ED',
  '--md-outline-variant': '#4C7DA8',
  '--md-primary': '#F5D04E',
  '--md-on-primary': '#13263A',
  '--md-primary-container': '#4378A8',
  '--md-on-primary-container': '#FFF3C4',
  '--md-secondary-container': '#386691',
  '--md-on-secondary-container': '#EDF5FC',
};

const GLASS_MILITARY_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(22, 46, 72, 0.72)',
  '--md-surface-container-low': 'rgba(34, 68, 102, 0.42)',
  '--md-surface-container': 'rgba(36, 72, 108, 0.56)',
  '--md-surface-container-high': 'rgba(54, 98, 140, 0.68)',
  '--md-on-surface': '#F7FAFF',
  '--md-on-surface-variant': '#D9E8F7',
  '--md-outline': 'rgba(148, 206, 255, 0.72)',
  '--md-outline-variant': 'rgba(148, 206, 255, 0.28)',
  '--md-primary': '#F5D04E',
  '--md-on-primary': '#13263A',
  '--md-primary-container': 'rgba(67, 120, 168, 0.62)',
  '--md-on-primary-container': '#FFF3C4',
  '--md-secondary-container': 'rgba(48, 88, 128, 0.52)',
  '--md-on-secondary-container': '#EDF5FC',
};

const DARK_GLASS_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(7, 12, 20, 0.80)',
  '--md-surface-container-low': 'rgba(12, 20, 32, 0.58)',
  '--md-surface-container': 'rgba(15, 24, 38, 0.68)',
  '--md-surface-container-high': 'rgba(26, 40, 62, 0.78)',
  '--md-on-surface': '#F2F6FC',
  '--md-on-surface-variant': '#B7CBE2',
  '--md-outline': 'rgba(130, 184, 238, 0.56)',
  '--md-outline-variant': 'rgba(130, 184, 238, 0.22)',
  '--md-primary': '#F5D04E',
  '--md-on-primary': '#0A121E',
  '--md-primary-container': 'rgba(34, 58, 88, 0.74)',
  '--md-on-primary-container': '#FFF3C4',
  '--md-secondary-container': 'rgba(22, 36, 56, 0.66)',
  '--md-on-secondary-container': '#E5EEF8',
};

const SKULL_TACTICAL_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(10, 7, 9, 0.86)',
  '--md-surface-container-low': 'rgba(20, 12, 14, 0.64)',
  '--md-surface-container': 'rgba(24, 14, 16, 0.74)',
  '--md-surface-container-high': 'rgba(42, 20, 22, 0.84)',
  '--md-on-surface': '#FAF4F0',
  '--md-on-surface-variant': '#D6BEB8',
  '--md-outline': 'rgba(235, 92, 62, 0.64)',
  '--md-outline-variant': 'rgba(235, 92, 62, 0.26)',
  '--md-primary': '#F5B942',
  '--md-on-primary': '#160908',
  '--md-primary-container': 'rgba(128, 28, 24, 0.70)',
  '--md-on-primary-container': '#FFE7BA',
  '--md-secondary-container': 'rgba(46, 20, 22, 0.74)',
  '--md-on-secondary-container': '#F5E4DE',
};

const NEW_YEAR_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(11, 14, 28, 0.78)',
  '--md-surface-container-low': 'rgba(18, 22, 42, 0.56)',
  '--md-surface-container': 'rgba(20, 25, 48, 0.64)',
  '--md-surface-container-high': 'rgba(38, 42, 74, 0.76)',
  '--md-on-surface': '#FFFBF0',
  '--md-on-surface-variant': '#E3D5AE',
  '--md-outline': 'rgba(245, 200, 86, 0.66)',
  '--md-outline-variant': 'rgba(245, 200, 86, 0.28)',
  '--md-primary': '#FFD466',
  '--md-on-primary': '#141124',
  '--md-primary-container': 'rgba(112, 82, 24, 0.62)',
  '--md-on-primary-container': '#FFF5D1',
  '--md-secondary-container': 'rgba(42, 38, 66, 0.66)',
  '--md-on-secondary-container': '#FFF3CC',
};

const STORAGE_GLASS_KEY = 'postospt:glass-mode';
const STORAGE_GLASS_NOTICE_KEY = 'postospt:newyear-greeting-seen-2027';

export const THEME_CHANGE_EVENT = 'postospt:glass-change';

function parseStoredTheme(raw: string | null): AppThemeMode {
  if (raw === '0' || raw === 'classic') return 'classic';
  if (raw === 'dark' || raw === 'dark-glass') return 'dark-glass';
  if (raw === 'skull') return 'skull';
  if (raw === '1' || raw === 'glass') return 'glass';
  return 'newyear';
}

function serializeTheme(mode: AppThemeMode): string {
  if (mode === 'classic') return '0';
  if (mode === 'dark-glass') return 'dark';
  if (mode === 'skull') return 'skull';
  if (mode === 'glass') return '1';
  return 'newyear';
}

export function loadThemeMode(): AppThemeMode {
  if (typeof window === 'undefined') return 'newyear';
  try {
    return parseStoredTheme(window.localStorage.getItem(STORAGE_GLASS_KEY));
  } catch {
    return 'newyear';
  }
}

export function saveThemeMode(mode: AppThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_GLASS_KEY, serializeTheme(mode));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function loadGlassNoticeSeen(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(STORAGE_GLASS_NOTICE_KEY) === '1';
  } catch {
    return true;
  }
}

export function markGlassNoticeSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_GLASS_NOTICE_KEY, '1');
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function applyMilitaryTheme(modeOverride?: AppThemeMode): void {
  const root = document.documentElement;
  const mode = modeOverride ?? loadThemeMode();
  root.classList.add('dark');

  if (mode === 'glass') {
    root.setAttribute('data-glass', 'on');
  } else if (mode === 'dark-glass') {
    root.setAttribute('data-glass', 'dark');
  } else if (mode === 'skull') {
    root.setAttribute('data-glass', 'skull');
  } else if (mode === 'newyear') {
    root.setAttribute('data-glass', 'newyear');
  } else {
    root.removeAttribute('data-glass');
  }

  const palette =
    mode === 'newyear'
      ? NEW_YEAR_PALETTE
      : mode === 'skull'
        ? SKULL_TACTICAL_PALETTE
        : mode === 'dark-glass'
          ? DARK_GLASS_PALETTE
          : mode === 'glass'
            ? GLASS_MILITARY_PALETTE
            : DARK_MILITARY_PALETTE;

  for (const [key, value] of Object.entries(palette)) {
    root.style.setProperty(key, value);
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    const color =
      mode === 'newyear'
        ? '#0B0E1C'
        : mode === 'skull'
          ? '#0A0709'
          : mode === 'dark-glass'
            ? '#070C14'
            : mode === 'glass'
              ? '#1A3652'
              : '#26496B';
    metaTheme.setAttribute('content', color);
  }
}

export function setThemeMode(mode: AppThemeMode): void {
  saveThemeMode(mode);
  applyMilitaryTheme(mode);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<AppThemeMode>(THEME_CHANGE_EVENT, { detail: mode }));
  }
}

export function subscribeThemeMode(listener: (mode: AppThemeMode) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<AppThemeMode | boolean>;
    if (
      custom.detail === 'glass' ||
      custom.detail === 'dark-glass' ||
      custom.detail === 'classic' ||
      custom.detail === 'skull' ||
      custom.detail === 'newyear'
    ) {
      listener(custom.detail);
    } else {
      listener(loadThemeMode());
    }
  };
  const storageHandler = (event: StorageEvent) => {
    if (event.key === STORAGE_GLASS_KEY) {
      const next = parseStoredTheme(event.newValue);
      applyMilitaryTheme(next);
      listener(next);
    }
  };
  window.addEventListener(THEME_CHANGE_EVENT, handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, handler);
    window.removeEventListener('storage', storageHandler);
  };
}
