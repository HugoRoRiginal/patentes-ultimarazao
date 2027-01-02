export type AppThemeMode =
  | 'sniper'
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

const SNIPER_ULTIMA_RAZAO_PALETTE: Record<string, string> = {
  '--md-surface': 'rgba(8, 16, 11, 0.62)',
  '--md-surface-container-low': 'rgba(12, 24, 16, 0.38)',
  '--md-surface-container': 'rgba(14, 28, 18, 0.46)',
  '--md-surface-container-high': 'rgba(22, 42, 28, 0.62)',
  '--md-on-surface': '#F4FAF5',
  '--md-on-surface-variant': '#C8DCCE',
  '--md-outline': 'rgba(116, 198, 134, 0.62)',
  '--md-outline-variant': 'rgba(116, 198, 134, 0.28)',
  '--md-primary': '#E8C66A',
  '--md-on-primary': '#0D1710',
  '--md-primary-container': 'rgba(38, 76, 48, 0.64)',
  '--md-on-primary-container': '#FFF5D4',
  '--md-secondary-container': 'rgba(24, 48, 32, 0.56)',
  '--md-on-secondary-container': '#E5F4E8',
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
    sniper: {
      tint: 'rgba(244, 249, 245, 0.92)',
      tintLow: 'rgba(252, 255, 252, 0.90)',
      tintHigh: 'rgba(220, 236, 224, 0.96)',
      ink: '#0B1A10',
      inkSoft: '#243E2C',
      outline: 'rgba(36, 98, 56, 0.50)',
      outlineSoft: 'rgba(36, 98, 56, 0.22)',
      primary: '#1B5A32',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(194, 226, 202, 0.94)',
      onPrimaryContainer: '#082412',
    },
    glass: {
      tint: 'rgba(246, 249, 253, 0.92)',
      tintLow: 'rgba(255, 255, 255, 0.90)',
      tintHigh: 'rgba(229, 237, 246, 0.96)',
      ink: '#0B1726',
      inkSoft: '#243B53',
      outline: 'rgba(22, 62, 104, 0.52)',
      outlineSoft: 'rgba(22, 62, 104, 0.22)',
      primary: '#134074',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(202, 222, 244, 0.94)',
      onPrimaryContainer: '#091F38',
    },
    'dark-glass': {
      tint: 'rgba(245, 247, 250, 0.92)',
      tintLow: 'rgba(255, 255, 255, 0.90)',
      tintHigh: 'rgba(226, 232, 240, 0.96)',
      ink: '#0F172A',
      inkSoft: '#273449',
      outline: 'rgba(36, 52, 76, 0.52)',
      outlineSoft: 'rgba(36, 52, 76, 0.22)',
      primary: '#1E3A5F',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(203, 213, 225, 0.94)',
      onPrimaryContainer: '#0B1526',
    },
    classic: {
      tint: '#F4F7FB',
      tintLow: '#FFFFFF',
      tintHigh: '#E2EBF4',
      ink: '#0B1928',
      inkSoft: '#243B53',
      outline: '#2C5C8A',
      outlineSoft: '#A5BDD4',
      primary: '#143E6B',
      onPrimary: '#FFFFFF',
      primaryContainer: '#C8DCF0',
      onPrimaryContainer: '#091D33',
    },
    skull: {
      tint: 'rgba(250, 246, 245, 0.92)',
      tintLow: 'rgba(255, 252, 251, 0.90)',
      tintHigh: 'rgba(239, 227, 223, 0.96)',
      ink: '#1C0E0B',
      inkSoft: '#432520',
      outline: 'rgba(148, 38, 24, 0.50)',
      outlineSoft: 'rgba(148, 38, 24, 0.22)',
      primary: '#821D12',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(242, 206, 198, 0.94)',
      onPrimaryContainer: '#3B0D06',
    },
    newyear: {
      tint: 'rgba(251, 249, 244, 0.93)',
      tintLow: 'rgba(255, 254, 250, 0.92)',
      tintHigh: 'rgba(240, 232, 216, 0.96)',
      ink: '#171422',
      inkSoft: '#3A324D',
      outline: 'rgba(130, 90, 14, 0.50)',
      outlineSoft: 'rgba(130, 90, 14, 0.22)',
      primary: '#6B4400',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(244, 224, 178, 0.94)',
      onPrimaryContainer: '#2E1D00',
    },
    camo: {
      tint: 'rgba(245, 249, 243, 0.92)',
      tintLow: 'rgba(252, 254, 250, 0.90)',
      tintHigh: 'rgba(227, 236, 221, 0.96)',
      ink: '#111E0F',
      inkSoft: '#283F24',
      outline: 'rgba(54, 84, 42, 0.50)',
      outlineSoft: 'rgba(54, 84, 42, 0.22)',
      primary: '#264419',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(202, 220, 190, 0.94)',
      onPrimaryContainer: '#101E0A',
    },
    desert: {
      tint: 'rgba(251, 248, 242, 0.93)',
      tintLow: 'rgba(255, 253, 249, 0.92)',
      tintHigh: 'rgba(239, 230, 214, 0.96)',
      ink: '#1E150B',
      inkSoft: '#42301B',
      outline: 'rgba(120, 80, 32, 0.50)',
      outlineSoft: 'rgba(120, 80, 32, 0.22)',
      primary: '#613B09',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(236, 218, 186, 0.94)',
      onPrimaryContainer: '#2A1904',
    },
    nightops: {
      tint: 'rgba(243, 249, 246, 0.92)',
      tintLow: 'rgba(251, 254, 253, 0.90)',
      tintHigh: 'rgba(220, 236, 228, 0.96)',
      ink: '#0A1C15',
      inkSoft: '#1E3F33',
      outline: 'rgba(18, 92, 64, 0.50)',
      outlineSoft: 'rgba(18, 92, 64, 0.22)',
      primary: '#0B4D35',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(188, 226, 210, 0.94)',
      onPrimaryContainer: '#052418',
    },
    naval: {
      tint: 'rgba(243, 248, 252, 0.92)',
      tintLow: 'rgba(251, 253, 255, 0.90)',
      tintHigh: 'rgba(220, 233, 242, 0.96)',
      ink: '#091A25',
      inkSoft: '#1F3E50',
      outline: 'rgba(18, 78, 104, 0.50)',
      outlineSoft: 'rgba(18, 78, 104, 0.22)',
      primary: '#0C4359',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(190, 220, 234, 0.94)',
      onPrimaryContainer: '#051E28',
    },
    arctic: {
      tint: 'rgba(246, 249, 253, 0.93)',
      tintLow: 'rgba(255, 255, 255, 0.92)',
      tintHigh: 'rgba(226, 236, 246, 0.96)',
      ink: '#0C1929',
      inkSoft: '#253D56',
      outline: 'rgba(34, 72, 112, 0.50)',
      outlineSoft: 'rgba(34, 72, 112, 0.22)',
      primary: '#123D6B',
      onPrimary: '#FFFFFF',
      primaryContainer: 'rgba(202, 222, 242, 0.94)',
      onPrimaryContainer: '#081C30',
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
const STORAGE_SNIPER_DEFAULT_MIGRATED = 'postospt:default-theme-sniper-v43';

export const THEME_CHANGE_EVENT = 'postospt:glass-change';
export const SCHEME_CHANGE_EVENT = 'postospt:scheme-change';

function parseStoredTheme(raw: string | null): AppThemeMode {
  if (raw === '0' || raw === 'classic') return 'classic';
  if (raw === 'dark' || raw === 'dark-glass') return 'dark-glass';
  if (raw === 'skull') return 'skull';
  if (raw === 'newyear') return 'newyear';
  if (raw === 'camo') return 'camo';
  if (raw === 'desert') return 'desert';
  if (raw === 'nightops') return 'nightops';
  if (raw === 'naval') return 'naval';
  if (raw === 'arctic') return 'arctic';
  if (raw === '1' || raw === 'glass') return 'glass';
  return 'sniper';
}

function serializeTheme(mode: AppThemeMode): string {
  if (mode === 'classic') return '0';
  if (mode === 'dark-glass') return 'dark';
  if (mode === 'skull') return 'skull';
  if (mode === 'newyear') return 'newyear';
  if (mode === 'camo') return 'camo';
  if (mode === 'desert') return 'desert';
  if (mode === 'nightops') return 'nightops';
  if (mode === 'naval') return 'naval';
  if (mode === 'arctic') return 'arctic';
  if (mode === 'glass') return '1';
  return 'sniper';
}

export function loadThemeMode(): AppThemeMode {
  if (typeof window === 'undefined') return 'sniper';
  try {
    const raw = window.localStorage.getItem(STORAGE_GLASS_KEY);
    if (window.localStorage.getItem(STORAGE_SNIPER_DEFAULT_MIGRATED) !== '1') {
      window.localStorage.setItem(STORAGE_SNIPER_DEFAULT_MIGRATED, '1');
      if (!raw || raw === 'newyear') {
        window.localStorage.setItem(STORAGE_GLASS_KEY, 'sniper');
        return 'sniper';
      }
    }
    return parseStoredTheme(raw);
  } catch {
    return 'sniper';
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
  _schemeOverride?: AppColorScheme
): void {
  const root = document.documentElement;
  const mode = modeOverride ?? loadThemeMode();
  const scheme: AppColorScheme = 'dark';

  root.classList.add('dark');
  root.setAttribute('data-scheme', 'dark');
  root.style.colorScheme = 'dark';

  if (mode === 'sniper') {
    root.setAttribute('data-glass', 'sniper');
  } else if (mode === 'glass') {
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
    mode === 'sniper'
      ? SNIPER_ULTIMA_RAZAO_PALETTE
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

  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  if (metaScheme) {
    metaScheme.setAttribute('content', 'dark');
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    const color =
      mode === 'sniper'
        ? '#0A140D'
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
      custom.detail === 'sniper' ||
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
