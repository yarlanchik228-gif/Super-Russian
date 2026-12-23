export type DifficultyId = 'beginner' | 'intermediate' | 'expert' | 'custom';

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export type CellMark = 'none' | 'flag' | 'question';

export type InteractionMode = 'reveal' | 'flag';

export type ThemeMode = 'light' | 'dark';

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  cols: number;
  rows: number;
  mines: number;
}

export interface CellData {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  mark: CellMark;
  adjacentMines: number;
  /** Whether this specific mine was clicked and triggered defeat */
  exploded: boolean;
  /** Whether a flag was placed on a safe cell (shown on defeat) */
  wrongFlag: boolean;
  /** Stagger index used for cascading reveal animation */
  revealWave: number;
}

export type Board = CellData[][];

export interface HintResult {
  row: number;
  col: number;
  action: 'reveal' | 'flag';
  reason: 'logic' | 'guess' | 'first';
  message: string;
}

export interface DifficultyStats {
  played: number;
  won: number;
  bestTime: number | null;
  currentStreak: number;
  bestStreak: number;
}

export type StatsMap = Record<'beginner' | 'intermediate' | 'expert', DifficultyStats>;

export interface UserSettings {
  soundEnabled: boolean;
  allowQuestionMarks: boolean;
  snowEnabled: boolean;
  theme: ThemeMode;
  customConfig: {
    cols: number;
    rows: number;
    mines: number;
  };
}

export const DIFFICULTY_PRESETS: Record<'beginner' | 'intermediate' | 'expert', DifficultyConfig> = {
  beginner: {
    id: 'beginner',
    label: 'Новичок',
    cols: 9,
    rows: 9,
    mines: 10,
  },
  intermediate: {
    id: 'intermediate',
    label: 'Любитель',
    cols: 16,
    rows: 16,
    mines: 40,
  },
  expert: {
    id: 'expert',
    label: 'Профи',
    cols: 30,
    rows: 16,
    mines: 99,
  },
};
