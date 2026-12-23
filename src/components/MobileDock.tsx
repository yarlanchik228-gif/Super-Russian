import React from 'react';
import { Flag, Lightbulb, MousePointerClick, RotateCcw } from 'lucide-react';
import { GameStatus, InteractionMode } from '../types/game';

interface MobileDockProps {
  interactionMode: InteractionMode;
  minesRemaining: number;
  status: GameStatus;
  onSelectMode: (mode: InteractionMode) => void;
  onHint: () => void;
  onRestart: () => void;
}

/**
 * Thumb-friendly sticky bottom control dock shown only on mobile (< 640px).
 * Gives instant one-tap switching between Reveal and Flag modes without reaching up.
 */
export const MobileDock: React.FC<MobileDockProps> = ({
  interactionMode,
  minesRemaining,
  status,
  onSelectMode,
  onHint,
  onRestart,
}) => {
  const gameEnded = status === 'won' || status === 'lost';

  const handleMode = (mode: InteractionMode) => {
    if (interactionMode === mode) return;
    if (navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignore vibration API errors
      }
    }
    onSelectMode(mode);
  };

  return (
    <div
      className="sm:hidden fixed bottom-0 inset-x-0 z-30 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#EBF1F6]/88 dark:bg-[#0D141C]/90 backdrop-blur-md border-t border-slate-200/80 dark:border-white/[0.08]"
      aria-label="Панель управления для телефона"
    >
      <div className="max-w-md mx-auto flex items-center gap-2">
        {/* Giant thumb-friendly Reveal / Flag segmented toggle */}
        <div
          className="flex-1 grid grid-cols-2 p-1 rounded-2xl bg-slate-200/90 dark:bg-[#17202B] border border-slate-300/60 dark:border-white/[0.07]"
          role="group"
          aria-label="Режим касания"
        >
          <button
            type="button"
            onClick={() => handleMode('reveal')}
            aria-pressed={interactionMode === 'reveal'}
            className={`min-h-[48px] px-3 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
              interactionMode === 'reveal'
                ? 'bg-white dark:bg-[#273445] text-[#14532D] dark:text-[#6EE7B7] shadow-sm'
                : 'text-slate-600 dark:text-slate-400 active:scale-95'
            }`}
          >
            <MousePointerClick className="w-[18px] h-[18px] shrink-0" />
            <span>Открыть</span>
          </button>

          <button
            type="button"
            onClick={() => handleMode('flag')}
            aria-pressed={interactionMode === 'flag'}
            className={`min-h-[48px] px-3 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B] ${
              interactionMode === 'flag'
                ? 'bg-[#C8282B] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 active:scale-95'
            }`}
          >
            <Flag className="w-[18px] h-[18px] shrink-0" />
            <span>Флаг</span>
            <span
              className={`font-mono text-xs tabular-nums ${
                interactionMode === 'flag'
                  ? 'text-white/90'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {minesRemaining}
            </span>
          </button>
        </div>

        {/* Quick thumb Hint button */}
        <button
          type="button"
          onClick={onHint}
          disabled={gameEnded}
          aria-label="Подсказка"
          className="w-12 h-[56px] rounded-2xl inline-flex items-center justify-center bg-white dark:bg-[#1A2430] border border-slate-200 dark:border-white/[0.08] text-[#C58B2A] dark:text-[#E5B85C] shadow-xs active:scale-95 disabled:opacity-40 transition-all cursor-pointer shrink-0"
        >
          <Lightbulb className="w-5 h-5" />
        </button>

        {/* Quick thumb Restart button */}
        <button
          type="button"
          onClick={onRestart}
          aria-label="Новая игра"
          className="w-12 h-[56px] rounded-2xl inline-flex items-center justify-center bg-white dark:bg-[#1A2430] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 shadow-xs active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
