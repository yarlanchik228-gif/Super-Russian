import React from 'react';
import {
  Flag,
  Lightbulb,
  Moon,
  MousePointerClick,
  RotateCcw,
  Snowflake,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DIFFICULTY_PRESETS,
  DifficultyId,
  GameStatus,
  HintResult,
  InteractionMode,
  ThemeMode,
} from '../types/game';
import { formatTime } from '../utils/minesweeper';

interface HudProps {
  difficultyId: DifficultyId;
  cols: number;
  rows: number;
  minesRemaining: number;
  totalMines: number;
  elapsedSeconds: number;
  revealedSafe: number;
  totalSafe: number;
  status: GameStatus;
  interactionMode: InteractionMode;
  soundEnabled: boolean;
  snowEnabled: boolean;
  theme: ThemeMode;
  bestTime: number | null;
  isNewRecord: boolean;
  board3BV: number | null;
  hint: HintResult | null;
  hintsUsed: number;
  onSelectDifficulty: (id: DifficultyId) => void;
  onToggleMode: (mode: InteractionMode) => void;
  onHint: () => void;
  onToggleSound: () => void;
  onToggleSnow: () => void;
  onToggleTheme: () => void;
  onRestart: () => void;
}

const DIFF_ORDER: DifficultyId[] = ['beginner', 'intermediate', 'expert', 'custom'];

export const Hud: React.FC<HudProps> = ({
  difficultyId,
  cols,
  rows,
  minesRemaining,
  totalMines,
  elapsedSeconds,
  revealedSafe,
  totalSafe,
  status,
  interactionMode,
  soundEnabled,
  snowEnabled,
  theme,
  bestTime,
  isNewRecord,
  board3BV,
  hint,
  hintsUsed,
  onSelectDifficulty,
  onToggleMode,
  onHint,
  onToggleSound,
  onToggleSnow,
  onToggleTheme,
  onRestart,
}) => {
  const progressPct = totalSafe > 0 ? Math.round((revealedSafe / totalSafe) * 100) : 0;
  const gameEnded = status === 'won' || status === 'lost';

  return (
    <div className="w-full max-w-[1180px] mx-auto flex flex-col gap-3 sm:gap-4">
      {/* Row 1: Difficulty segmented bar + unboxed metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        <div
          className="grid grid-cols-4 sm:inline-flex items-center p-1 rounded-xl bg-slate-200/80 dark:bg-[#17202B] border border-slate-300/60 dark:border-white/[0.06] w-full sm:w-auto"
          role="tablist"
          aria-label="Сложность игры"
        >
          {DIFF_ORDER.map((id) => {
            const active = difficultyId === id;
            const label = id === 'custom' ? 'Свой' : DIFFICULTY_PRESETS[id].label;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectDifficulty(id)}
                className={`px-2 sm:px-3.5 py-2 sm:py-1.5 text-[13px] font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                  active
                    ? 'bg-white dark:bg-[#273445] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Clean unboxed metadata */}
        <div className="flex items-center justify-center sm:justify-end gap-2 text-[12px] sm:text-[13px] text-slate-500 dark:text-slate-400 font-medium tabular-nums">
          <span>
            {cols}×{rows}
          </span>
          <span aria-hidden="true">·</span>
          <span>{totalMines} мин</span>
          {bestTime !== null && difficultyId !== 'custom' && (
            <>
              <span aria-hidden="true">·</span>
              <span>Рекорд {formatTime(bestTime)}</span>
            </>
          )}
        </div>
      </div>

      {/* Row 2: Precision instrument bar with numeric counters & tool controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-white/95 dark:bg-[#141D28]/95 border border-slate-200/90 dark:border-white/[0.07]">
        {/* Numeric counters */}
        <div className="flex items-center gap-4 sm:gap-8">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              Мины
            </span>
            <span
              className={`font-mono text-xl sm:text-2xl font-semibold tabular-nums leading-tight mt-0.5 ${
                minesRemaining < 0
                  ? 'text-[#C8282B] dark:text-[#F87171]'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {String(minesRemaining).padStart(2, '0')}
            </span>
          </div>

          <div className="h-7 sm:h-8 w-px bg-slate-200 dark:bg-white/[0.08]" aria-hidden="true" />

          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              Время
            </span>
            <span className="font-mono text-xl sm:text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100 leading-tight mt-0.5">
              {formatTime(elapsedSeconds)}
            </span>
          </div>

          <div className="h-7 sm:h-8 w-px bg-slate-200 dark:bg-white/[0.08]" aria-hidden="true" />

          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              Открыто
            </span>
            <span className="font-mono text-xl sm:text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100 leading-tight mt-0.5">
              {progressPct}%
            </span>
          </div>
        </div>

        {/* Interactive tools */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Open / Flag toggle shown on tablet/desktop (mobile gets the large sticky bottom dock!) */}
          <div
            className="hidden sm:inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#0D141C] border border-slate-200/80 dark:border-white/[0.06]"
            role="group"
            aria-label="Режим клика"
          >
            <button
              type="button"
              onClick={() => onToggleMode('reveal')}
              title="Открывать клетки (Пробел)"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                interactionMode === 'reveal'
                  ? 'bg-white dark:bg-[#273445] text-[#14532D] dark:text-[#6EE7B7] shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5 shrink-0" />
              <span>Открыть</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleMode('flag')}
              title="Ставить флаги (Пробел)"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B] ${
                interactionMode === 'flag'
                  ? 'bg-[#C8282B] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Flag className="w-3.5 h-3.5 shrink-0" />
              <span>Флаг</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onHint}
            disabled={gameEnded}
            title="Логическая подсказка (H)"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-[13px] font-medium border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1B2532] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#243040] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C58B2A]"
          >
            <Lightbulb className="w-4 h-4 text-[#C58B2A] dark:text-[#E5B85C] shrink-0" />
            <span className="hidden md:inline">Подсказка</span>
          </button>

          <button
            type="button"
            onClick={onToggleSnow}
            aria-label={snowEnabled ? 'Выключить снегопад' : 'Включить снегопад'}
            title={snowEnabled ? 'Выключить снег' : 'Включить снег'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
              snowEnabled
                ? 'border-sky-300/70 dark:border-sky-400/30 bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300'
                : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1B2532] text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Snowflake className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1B2532] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#243040] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1B2532] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#243040] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#E5B85C]" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Contextual outcome strip OR hint feedback */}
      {status === 'won' && (
        <div
          role="status"
          className="animate-panel-in flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 rounded-2xl bg-[#166534]/10 dark:bg-[#22C55E]/[0.12] border border-[#166534]/25 dark:border-[#22C55E]/25"
        >
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-sm">
            <span className="font-display font-semibold text-[#14532D] dark:text-[#6EE7B7] text-base">
              Победа! С наступающим!
            </span>
            <span className="text-slate-700 dark:text-slate-200 tabular-nums">
              Время {formatTime(elapsedSeconds)}
            </span>
            {isNewRecord && (
              <>
                <span className="text-[#C58B2A]" aria-hidden="true">·</span>
                <span className="font-semibold text-[#9A6B1A] dark:text-[#E5B85C]">
                  Новый рекорд
                </span>
              </>
            )}
            {board3BV !== null && (
              <>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                  3BV: {board3BV}
                </span>
              </>
            )}
            {hintsUsed > 0 && (
              <>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                  Подсказок: {hintsUsed}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-xl bg-[#166534] hover:bg-[#14532D] dark:bg-[#22A06B] dark:hover:bg-[#1F9161] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Играть снова
          </button>
        </div>
      )}

      {status === 'lost' && (
        <div
          role="status"
          className="animate-panel-in flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 rounded-2xl bg-[#C8282B]/[0.08] dark:bg-[#E8484A]/[0.12] border border-[#C8282B]/25 dark:border-[#E8484A]/30"
        >
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-sm">
            <span className="font-display font-semibold text-[#A61D20] dark:text-[#FCA5A5] text-base">
              Вы задели мину
            </span>
            <span className="text-slate-700 dark:text-slate-200 tabular-nums">
              Открыто {progressPct}% · {formatTime(elapsedSeconds)}
            </span>
          </div>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-xl bg-[#C8282B] hover:bg-[#A61D20] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Попробовать снова
          </button>
        </div>
      )}

      {!gameEnded && hint && (
        <div
          role="status"
          className="animate-panel-in flex items-center justify-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-200 text-center"
        >
          <span
            className={`font-semibold ${
              hint.action === 'flag'
                ? 'text-[#C8282B] dark:text-[#F87171]'
                : 'text-[#14532D] dark:text-[#6EE7B7]'
            }`}
          >
            {hint.action === 'flag' ? 'Мина:' : 'Безопасно:'}
          </span>
          <span>{hint.message}</span>
        </div>
      )}
    </div>
  );
};
