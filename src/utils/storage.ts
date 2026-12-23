import { DifficultyStats, StatsMap, ThemeMode, UserSettings } from '../types/game';

const STATS_KEY = 'saper_stats_v1';
const SETTINGS_KEY = 'saper_settings_v1';
const THEME_KEY = 'saper_theme_v1';

const emptyDifficultyStats = (): DifficultyStats => ({
  played: 0,
  won: 0,
  bestTime: null,
  currentStreak: 0,
  bestStreak: 0,
});

export function defaultStats(): StatsMap {
  return {
    beginner: emptyDifficultyStats(),
    intermediate: emptyDifficultyStats(),
    expert: emptyDifficultyStats(),
  };
}

export function loadStats(): StatsMap {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return defaultStats();
    const parsed = JSON.parse(raw) as Partial<StatsMap>;
    return {
      beginner: { ...emptyDifficultyStats(), ...(parsed.beginner ?? {}) },
      intermediate: { ...emptyDifficultyStats(), ...(parsed.intermediate ?? {}) },
      expert: { ...emptyDifficultyStats(), ...(parsed.expert ?? {}) },
    };
  } catch {
    return defaultStats();
  }
}

export function saveStats(stats: StatsMap): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadSettings(): UserSettings {
  const theme = loadInitialTheme();
  const defaults: UserSettings = {
    soundEnabled: true,
    allowQuestionMarks: false,
    snowEnabled: true,
    theme,
    customConfig: { cols: 12, rows: 12, mines: 24 },
  };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
      allowQuestionMarks:
        typeof parsed.allowQuestionMarks === 'boolean' ? parsed.allowQuestionMarks : defaults.allowQuestionMarks,
      snowEnabled: typeof parsed.snowEnabled === 'boolean' ? parsed.snowEnabled : defaults.snowEnabled,
      theme,
      customConfig: {
        cols: Math.min(30, Math.max(6, Number(parsed.customConfig?.cols) || 12)),
        rows: Math.min(24, Math.max(6, Number(parsed.customConfig?.rows) || 12)),
        mines: Math.max(1, Number(parsed.customConfig?.mines) || 24),
      },
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    saveTheme(settings.theme);
  } catch {
    // Ignore
  }
}
