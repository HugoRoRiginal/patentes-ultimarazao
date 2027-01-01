export type AppThemeMode =
  | 'glass'
  | 'dark-glass'
  | 'classic'
  | 'skull'
  | 'newyear'
  | 'camo'
  | 'desert'
  | 'nightops'
  | 'naval'
  | 'arctic';

export type AppColorScheme = 'dark' | 'light';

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
  '--md-surface': 'rgba(20, 42, 66, 0.56)',
  '--md-surface-container-low': 'rgba(28, 58, 88, 0.30)',
  '--md-surface-container': 'rgba(32, 64, 98, 0.42)',
  '--md-surface-container-high': 'rgba(48, 88, 128, 0.56)',
  '--md-on-surface': '#F7FAFF',
  '--md-on-surface-variant': '#DFECFA',
  '--md-outline': 'rgba(148, 206, 255, 0.72)',
  '--md-outline-variant': 'rgba(148, 206, 255, 0.30)',
  '--md-primary': '#F5D04E',
  '--md-on-primary': '#13263A',
  '--md-primary-container': 'rgba(62, 112, 158, 0.54)',
  '--md-on-primary-container': '#FFF3C4',
  '--md-secondary-container': 'rgba(42, 78, 116, 0.44)',
  '--md-on-secondary-container': '#EDF5FC',
};

const DARK_GLASS_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(7, 12, 20, 0.64)',
  '--md-surface-container-low': 'rgba(10, 18, 30, 0.42)',
  '--md-surface-container': 'rgba(14, 22, 36, 0.50)',
  '--md-surface-container-high': 'rgba(24, 38, 58, 0.64)',
  '--md-on-surface': '#F4F8FD',
  '--md-on-surface-variant': '#C4D6EA',
  '--md-outline': 'rgba(130, 184, 238, 0.58)',
  '--md-outline-variant': 'rgba(130, 184, 238, 0.24)',
  '--md-primary': '#F5D04E',
  '--md-on-primary': '#0A121E',
  '--md-primary-container': 'rgba(34, 58, 88, 0.62)',
  '--md-on-primary-container': '#FFF3C4',
  '--md-secondary-container': 'rgba(22, 36, 56, 0.54)',
  '--md-on-secondary-container': '#E5EEF8',
};

const SKULL_TACTICAL_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(10, 7, 9, 0.68)',
  '--md-surface-container-low': 'rgba(18, 10, 12, 0.46)',
  '--md-surface-container': 'rgba(22, 12, 14, 0.54)',
  '--md-surface-container-high': 'rgba(40, 18, 20, 0.68)',
  '--md-on-surface': '#FAF4F0',
  '--md-on-surface-variant': '#DEC8C2',
  '--md-outline': 'rgba(235, 92, 62, 0.66)',
  '--md-outline-variant': 'rgba(235, 92, 62, 0.28)',
  '--md-primary': '#F5B942',
  '--md-on-primary': '#160908',
  '--md-primary-container': 'rgba(128, 28, 24, 0.60)',
  '--md-on-primary-container': '#FFE7BA',
  '--md-secondary-container': 'rgba(46, 20, 22, 0.58)',
  '--md-on-secondary-container': '#F5E4DE',
};

const NEW_YEAR_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(11, 14, 28, 0.62)',
  '--md-surface-container-low': 'rgba(16, 20, 38, 0.40)',
  '--md-surface-container': 'rgba(18, 24, 44, 0.48)',
  '--md-surface-container-high': 'rgba(34, 40, 70, 0.62)',
  '--md-on-surface': '#FFFBF0',
  '--md-on-surface-variant': '#EADDBB',
  '--md-outline': 'rgba(245, 200, 86, 0.66)',
  '--md-outline-variant': 'rgba(245, 200, 86, 0.28)',
  '--md-primary': '#FFD466',
  '--md-on-primary': '#141124',
  '--md-primary-container': 'rgba(112, 82, 24, 0.56)',
  '--md-on-primary-container': '#FFF5D1',
  '--md-secondary-container': 'rgba(42, 38, 66, 0.52)',
  '--md-on-secondary-container': '#FFF3CC',
};

const CAMO_WOODLAND_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(16, 26, 18, 0.62)',
  '--md-surface-container-low': 'rgba(22, 36, 24, 0.40)',
  '--md-surface-container': 'rgba(26, 42, 28, 0.48)',
  '--md-surface-container-high': 'rgba(40, 62, 42, 0.62)',
  '--md-on-surface': '#F4F8F2',
  '--md-on-surface-variant': '#CBDCC5',
  '--md-outline': 'rgba(156, 186, 126, 0.62)',
  '--md-outline-variant': 'rgba(136, 168, 108, 0.28)',
  '--md-primary': '#E9C85E',
  '--md-on-primary': '#141E14',
  '--md-primary-container': 'rgba(64, 88, 52, 0.62)',
  '--md-on-primary-container': '#FFF3C4',
  '--md-secondary-container': 'rgba(38, 56, 36, 0.56)',
  '--md-on-secondary-container': '#E7F2E2',
};

const DESERT_MULTICAM_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(28, 22, 16, 0.62)',
  '--md-surface-container-low': 'rgba(40, 30, 20, 0.40)',
  '--md-surface-container': 'rgba(46, 36, 24, 0.48)',
  '--md-surface-container-high': 'rgba(68, 52, 34, 0.62)',
  '--md-on-surface': '#FCF6EC',
  '--md-on-surface-variant': '#E3CEB0',
  '--md-outline': 'rgba(218, 182, 124, 0.62)',
  '--md-outline-variant': 'rgba(204, 166, 108, 0.28)',
  '--md-primary': '#F0C86E',
  '--md-on-primary': '#1F160C',
  '--md-primary-container': 'rgba(104, 78, 46, 0.62)',
  '--md-on-primary-container': '#FFF1CE',
  '--md-secondary-container': 'rgba(64, 48, 30, 0.56)',
  '--md-on-secondary-container': '#F5E8D2',
};

const NIGHT_OPS_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(8, 18, 15, 0.64)',
  '--md-surface-container-low': 'rgba(12, 26, 22, 0.42)',
  '--md-surface-container': 'rgba(16, 32, 26, 0.50)',
  '--md-surface-container-high': 'rgba(26, 52, 42, 0.64)',
  '--md-on-surface': '#ECF8F2',
  '--md-on-surface-variant': '#B8DAC9',
  '--md-outline': 'rgba(108, 214, 166, 0.60)',
  '--md-outline-variant': 'rgba(94, 188, 146, 0.26)',
  '--md-primary': '#7CE2B2',
  '--md-on-primary': '#071B13',
  '--md-primary-container': 'rgba(26, 86, 64, 0.62)',
  '--md-on-primary-container': '#DCFFF0',
  '--md-secondary-container': 'rgba(22, 48, 38, 0.56)',
  '--md-on-secondary-container': '#D9F5E8',
};

const NAVAL_MARITIME_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(10, 26, 36, 0.62)',
  '--md-surface-container-low': 'rgba(14, 36, 48, 0.40)',
  '--md-surface-container': 'rgba(18, 44, 58, 0.48)',
  '--md-surface-container-high': 'rgba(28, 62, 80, 0.62)',
  '--md-on-surface': '#EFF8FC',
  '--md-on-surface-variant': '#BDD8E6',
  '--md-outline': 'rgba(103, 184, 206, 0.62)',
  '--md-outline-variant': 'rgba(96, 172, 194, 0.28)',
  '--md-primary': '#F2CA58',
  '--md-on-primary': '#0B1D28',
  '--md-primary-container': 'rgba(28, 78, 100, 0.62)',
  '--md-on-primary-container': '#FFF3C8',
  '--md-secondary-container': 'rgba(22, 54, 70, 0.56)',
  '--md-on-secondary-container': '#E0F2FA',
};

const ARCTIC_TACTICAL_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(20, 28, 38, 0.60)',
  '--md-surface-container-low': 'rgba(28, 40, 54, 0.38)',
  '--md-surface-container': 'rgba(34, 48, 64, 0.46)',
  '--md-surface-container-high': 'rgba(52, 70, 92, 0.60)',
  '--md-on-surface': '#F4F8FC',
  '--md-on-surface-variant': '#CFDCEB',
  '--md-outline': 'rgba(158, 198, 230, 0.66)',
  '--md-outline-variant': 'rgba(158, 198, 230, 0.28)',
  '--md-primary': '#9ED4FF',
  '--md-on-primary': '#0D1C2B',
  '--md-primary-container': 'rgba(58, 92, 124, 0.60)',
  '--md-on-primary-container': '#EAF5FF',
  '--md-secondary-container': 'rgba(42, 62, 84, 0.54)',
  '--md-on-secondary-container': '#E6F0FA',
};

// Light frosted-glass palettes paired with each theme's tactical accent hue
function getLightPalette(mode: AppThemeMode): Record<string, string> {
  const accentMap: Record<
    AppThemeMode,
    {
      tint: string;
      tintLow: string;
      tintHigh: string;
      ink: string;
      inkSoft: string;
      outline: string;
      outlineSoft: string;
      primary: string;
      onPrimary: string;
      primaryContainer: string;
      onPrimaryContainer: string;
    }
  > = {
    glass: {
      tint: 'rgba(236, 244, 252, 0.72)',
      tintLow: 'rgba(244, 248, 253, 0.60)',
      tintHigh: 'rgba(222, 235, 248, 0.80)',
      ink: '#10243A',
      inkSoft: '#35516E',
      outline: 'rgba(38, 86, 134, 0.58)',
      outlineSoft: 'rgba(38, 86, 134, 0.24)',
      primary: '#1E5488',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(194, 218, 242, 0.82)',
      onPrimaryContainer: '#0F2E4D',
    },
    'dark-glass': {
      tint: 'rgba(234, 238, 244, 0.74)',
      tintLow: 'rgba(243, 246, 250, 0.62)',
      tintHigh: 'rgba(218, 226, 236, 0.82)',
      ink: '#111827',
      inkSoft: '#374151',
      outline: 'rgba(55, 78, 108, 0.56)',
      outlineSoft: 'rgba(55, 78, 108, 0.22)',
      primary: '#1D426E',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(198, 212, 230, 0.82)',
      onPrimaryContainer: '#102136',
    },
    classic: {
      tint: '#E8F0F8',
      tintLow: '#F2F6FB',
      tintHigh: '#D8E5F2',
      ink: '#11263B',
      inkSoft: '#36526E',
      outline: '#3E709E',
      outlineSoft: '#A9C2DA',
      primary: '#1F5689',
      onPrimary: '#FFFFFF',
      primaryContainer: '#C4D9EE',
      onPrimaryContainer: '#0F2A44',
    },
    skull: {
      tint: 'rgba(244, 237, 234, 0.74)',
      tintLow: 'rgba(250, 245, 243, 0.62)',
      tintHigh: 'rgba(232, 218, 212, 0.82)',
      ink: '#241310',
      inkSoft: '#5A362E',
      outline: 'rgba(176, 60, 40, 0.56)',
      outlineSoft: 'rgba(176, 60, 40, 0.24)',
      primary: '#9E2B1C',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(242, 206, 198, 0.84)',
      onPrimaryContainer: '#4E140C',
    },
    newyear: {
      tint: 'rgba(246, 243, 235, 0.74)',
      tintLow: 'rgba(251, 249, 243, 0.62)',
      tintHigh: 'rgba(236, 228, 208, 0.82)',
      ink: '#1D1A2C',
      inkSoft: '#504766',
      outline: 'rgba(166, 124, 34, 0.58)',
      outlineSoft: 'rgba(166, 124, 34, 0.24)',
      primary: '#8A6008',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(244, 226, 178, 0.84)',
      onPrimaryContainer: '#3E2B02',
    },
    camo: {
      tint: 'rgba(238, 243, 234, 0.74)',
      tintLow: 'rgba(246, 249, 243, 0.62)',
      tintHigh: 'rgba(222, 232, 214, 0.82)',
      ink: '#182616',
      inkSoft: '#3E5438',
      outline: 'rgba(78, 108, 62, 0.56)',
      outlineSoft: 'rgba(78, 108, 62, 0.24)',
      primary: '#3B5C2B',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(206, 222, 194, 0.84)',
      onPrimaryContainer: '#182B10',
    },
    desert: {
      tint: 'rgba(246, 240, 230, 0.74)',
      tintLow: 'rgba(251, 247, 240, 0.62)',
      tintHigh: 'rgba(234, 222, 202, 0.82)',
      ink: '#291E12',
      inkSoft: '#5D462C',
      outline: 'rgba(148, 106, 56, 0.56)',
      outlineSoft: 'rgba(148, 106, 56, 0.24)',
      primary: '#805518',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(236, 218, 186, 0.84)',
      onPrimaryContainer: '#3D2709',
    },
    nightops: {
      tint: 'rgba(232, 243, 239, 0.74)',
      tintLow: 'rgba(242, 249, 246, 0.62)',
      tintHigh: 'rgba(212, 232, 224, 0.82)',
      ink: '#0F261E',
      inkSoft: '#2E5648',
      outline: 'rgba(32, 118, 86, 0.56)',
      outlineSoft: 'rgba(32, 118, 86, 0.24)',
      primary: '#146B4B',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(190, 228, 212, 0.84)',
      onPrimaryContainer: '#093424',
    },
    naval: {
      tint: 'rgba(232, 241, 246, 0.74)',
      tintLow: 'rgba(242, 247, 250, 0.62)',
      tintHigh: 'rgba(212, 229, 238, 0.82)',
      ink: '#0E2430',
      inkSoft: '#315264',
      outline: 'rgba(30, 102, 128, 0.56)',
      outlineSoft: 'rgba(30, 102, 128, 0.24)',
      primary: '#165E78',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(192, 222, 234, 0.84)',
      onPrimaryContainer: '#092D3A',
    },
    arctic: {
      tint: 'rgba(238, 244, 250, 0.76)',
      tintLow: 'rgba(246, 250, 254, 0.64)',
      tintHigh: 'rgba(220, 232, 244, 0.84)',
      ink: '#132234',
      inkSoft: '#39526C',
      outline: 'rgba(54, 96, 138, 0.56)',
      outlineSoft: 'rgba(54, 96, 138, 0.24)',
      primary: '#1D5284',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(202, 222, 242, 0.84)',
      onPrimaryContainer: '#0E2942',
    },
  };

  const a = accentMap[mode];
  return {
    '--md-surface': a.tint,
    '--md-surface-container-low': a.tintLow,
    '--md-surface-container': a.tint,
    '--md-surface-container-high': a.tintHigh,
    '--md-on-surface': a.ink,
    '--md-on-surface-variant': a.inkSoft,
    '--md-outline': a.outline,
    '--md-outline-variant': a.outlineSoft,
    '--md-primary': a.primary,
    '--md-on-primary': a.onPrimary,
    '--md-primary-container': a.primaryContainer,
    '--md-on-primary-container': a.onPrimaryContainer,
    '--md-secondary-container': a.tintHigh,
    '--md-on-secondary-container': a.ink,
  };
}

const STORAGE_GLASS_KEY = 'postospt:glass-mode';
const STORAGE_SCHEME_KEY = 'postospt:color-scheme';
const STORAGE_GLASS_NOTICE_KEY = 'postospt:newyear-greeting-seen-2027';

export const THEME_CHANGE_EVENT = 'postospt:glass-change';
export const SCHEME_CHANGE_EVENT = 'postospt:scheme-change';

function parseStoredTheme(raw: string | null): AppThemeMode {
  if (raw === '0' || raw === 'classic') return 'classic';
  if (raw === 'dark' || raw === 'dark-glass') return 'dark-glass';
  if (raw === 'skull') return 'skull';
  if (raw === 'camo') return 'camo';
  if (raw === 'desert') return 'desert';
  if (raw === 'nightops') return 'nightops';
  if (raw === 'naval') return 'naval';
  if (raw === 'arctic') return 'arctic';
  if (raw === '1' || raw === 'glass') return 'glass';
  return 'newyear';
}

function serializeTheme(mode: AppThemeMode): string {
  if (mode === 'classic') return '0';
  if (mode === 'dark-glass') return 'dark';
  if (mode === 'skull') return 'skull';
  if (mode === 'camo') return 'camo';
  if (mode === 'desert') return 'desert';
  if (mode === 'nightops') return 'nightops';
  if (mode === 'naval') return 'naval';
  if (mode === 'arctic') return 'arctic';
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

export function loadColorScheme(): AppColorScheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    return window.localStorage.getItem(STORAGE_SCHEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveColorScheme(scheme: AppColorScheme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_SCHEME_KEY, scheme);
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

export function applyMilitaryTheme(
  modeOverride?: AppThemeMode,
  schemeOverride?: AppColorScheme
): void {
  const root = document.documentElement;
  const mode = modeOverride ?? loadThemeMode();
  const scheme = schemeOverride ?? loadColorScheme();

  if (scheme === 'light') {
    root.classList.remove('dark');
    root.setAttribute('data-scheme', 'light');
    root.style.colorScheme = 'light';
  } else {
    root.classList.add('dark');
    root.setAttribute('data-scheme', 'dark');
    root.style.colorScheme = 'dark';
  }

  if (mode === 'glass') {
    root.setAttribute('data-glass', 'on');
  } else if (mode === 'dark-glass') {
    root.setAttribute('data-glass', 'dark');
  } else if (mode === 'skull') {
    root.setAttribute('data-glass', 'skull');
  } else if (mode === 'newyear') {
    root.setAttribute('data-glass', 'newyear');
  } else if (mode === 'camo') {
    root.setAttribute('data-glass', 'camo');
  } else if (mode === 'desert') {
    root.setAttribute('data-glass', 'desert');
  } else if (mode === 'nightops') {
    root.setAttribute('data-glass', 'nightops');
  } else if (mode === 'naval') {
    root.setAttribute('data-glass', 'naval');
  } else if (mode === 'arctic') {
    root.setAttribute('data-glass', 'arctic');
  } else {
    root.removeAttribute('data-glass');
  }

  const palette =
    scheme === 'light'
      ? getLightPalette(mode)
      : mode === 'newyear'
        ? NEW_YEAR_PALETTE
        : mode === 'skull'
          ? SKULL_TACTICAL_PALETTE
          : mode === 'camo'
            ? CAMO_WOODLAND_PALETTE
            : mode === 'desert'
              ? DESERT_MULTICAM_PALETTE
              : mode === 'nightops'
                ? NIGHT_OPS_PALETTE
                : mode === 'naval'
                  ? NAVAL_MARITIME_PALETTE
                  : mode === 'arctic'
                    ? ARCTIC_TACTICAL_PALETTE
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
      scheme === 'light'
        ? '#E8F0F8'
        : mode === 'newyear'
          ? '#0B0E1C'
          : mode === 'skull'
            ? '#0A0709'
            : mode === 'camo'
              ? '#101A12'
              : mode === 'desert'
                ? '#1C1610'
                : mode === 'nightops'
                  ? '#08120F'
                  : mode === 'naval'
                    ? '#0A1A24'
                    : mode === 'arctic'
                      ? '#141C26'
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

export function setColorScheme(scheme: AppColorScheme): void {
  saveColorScheme(scheme);
  applyMilitaryTheme(undefined, scheme);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<AppColorScheme>(SCHEME_CHANGE_EVENT, { detail: scheme })
    );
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
      custom.detail === 'newyear' ||
      custom.detail === 'camo' ||
      custom.detail === 'desert' ||
      custom.detail === 'nightops' ||
      custom.detail === 'naval' ||
      custom.detail === 'arctic'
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

export function subscribeColorScheme(listener: (scheme: AppColorScheme) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<AppColorScheme>;
    if (custom.detail === 'light' || custom.detail === 'dark') {
      listener(custom.detail);
    } else {
      listener(loadColorScheme());
    }
  };
  const storageHandler = (event: StorageEvent) => {
    if (event.key === STORAGE_SCHEME_KEY) {
      const next: AppColorScheme = event.newValue === 'light' ? 'light' : 'dark';
      applyMilitaryTheme(undefined, next);
      listener(next);
    }
  };
  window.addEventListener(SCHEME_CHANGE_EVENT, handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener(SCHEME_CHANGE_EVENT, handler);
    window.removeEventListener('storage', storageHandler);
  };
}
