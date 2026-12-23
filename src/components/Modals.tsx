import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { DIFFICULTY_PRESETS, StatsMap, UserSettings } from '../types/game';
import { formatTime } from '../utils/minesweeper';
import { PWAInstallButton } from './PWAInstallButton';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, onClose, children }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/45 dark:bg-black/65 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="animate-panel-in w-full max-w-md rounded-2xl bg-white dark:bg-[#171B22] border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-white/[0.06]">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  );
};

/* ---------------- Rules Modal ---------------- */
export const RulesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalShell title="Правила игры" onClose={onClose}>
    <div className="space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
      <p>
        Откройте все безопасные клетки, не задев ни одной мины. Первый ход всегда безопасен и
        открывает свободную область вокруг клика.
      </p>
      <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-start justify-between gap-4">
          <span className="font-medium text-slate-900 dark:text-slate-100 shrink-0">Цифра в клетке</span>
          <span className="text-right">Число мин среди 8 соседних клеток</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="font-medium text-slate-900 dark:text-slate-100 shrink-0">Открыть клетку</span>
          <span className="text-right">ЛКМ или касание</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="font-medium text-slate-900 dark:text-slate-100 shrink-0">Поставить флаг</span>
          <span className="text-right">ПКМ, Shift + клик или долгое нажатие</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="font-medium text-slate-900 dark:text-slate-100 shrink-0">Быстрый аккорд</span>
          <span className="text-right">Клик по цифре, если вокруг нужное число флагов</span>
        </div>
      </div>
      <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-xs text-slate-500 dark:text-slate-400">
        Клавиши: <span className="font-mono text-slate-700 dark:text-slate-200">R</span> — новая игра ·{' '}
        <span className="font-mono text-slate-700 dark:text-slate-200">Пробел</span> — открыть/флаг ·{' '}
        <span className="font-mono text-slate-700 dark:text-slate-200">H</span> — подсказка
      </div>
    </div>
  </ModalShell>
);

/* ---------------- Stats Modal ---------------- */
interface StatsModalProps {
  stats: StatsMap;
  onResetStats: () => void;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ stats, onResetStats, onClose }) => {
  const keys = ['beginner', 'intermediate', 'expert'] as const;

  return (
    <ModalShell title="Рекорды и статистика" onClose={onClose}>
      <div className="space-y-4">
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          {keys.map((key) => {
            const s = stats[key];
            const preset = DIFFICULTY_PRESETS[key];
            const winRate = s.played > 0 ? Math.round((s.won / s.played) * 100) : 0;

            return (
              <div key={key} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <span className="font-display font-semibold text-slate-900 dark:text-white">
                      {preset.label}
                    </span>
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {preset.cols}×{preset.rows} · {preset.mines} мин
                    </span>
                  </div>
                  <span className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {s.bestTime !== null ? formatTime(s.bestTime) : '—'}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>Игр: {s.played}</span>
                  <span aria-hidden="true">·</span>
                  <span>Побед: {s.won} ({winRate}%)</span>
                  <span aria-hidden="true">·</span>
                  <span>Серия: {s.currentStreak} (макс. {s.bestStreak})</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          <button
            type="button"
            onClick={onResetStats}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#E03E2D] dark:text-slate-400 dark:hover:text-[#F87171] transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Сбросить статистику
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-[13px] font-medium rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Готово
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ---------------- Settings Modal ---------------- */
interface SettingsModalProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => (
  <ModalShell title="Настройки" onClose={onClose}>
    <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
      <label className="flex items-center justify-between gap-4 py-3 first:pt-1 cursor-pointer">
        <div>
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Звуковые эффекты</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Мягкие щелчки плиток, флагов и победы
          </div>
        </div>
        <input
          type="checkbox"
          checked={settings.soundEnabled}
          onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
          className="w-4 h-4 accent-[#2563EB] cursor-pointer"
        />
      </label>

      <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
        <div>
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Снегопад на фоне</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Лёгкая новогодняя атмосфера
          </div>
        </div>
        <input
          type="checkbox"
          checked={settings.snowEnabled}
          onChange={(e) => onUpdateSettings({ snowEnabled: e.target.checked })}
          className="w-4 h-4 accent-[#166534] cursor-pointer"
        />
      </label>

      <label className="flex items-center justify-between gap-4 py-3 cursor-pointer">
        <div>
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Метка «?» на клетках</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Цикл ПКМ: флаг → вопрос → пусто
          </div>
        </div>
        <input
          type="checkbox"
          checked={settings.allowQuestionMarks}
          onChange={(e) => onUpdateSettings({ allowQuestionMarks: e.target.checked })}
          className="w-4 h-4 accent-[#166534] cursor-pointer"
        />
      </label>

      <div className="flex items-center justify-between gap-4 py-3 last:pb-1">
        <div>
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Тема оформления</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Светлая керамика или тёмный графит
          </div>
        </div>
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#0F1217] border border-slate-200 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'light' })}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              settings.theme === 'light'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Светлая
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'dark' })}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              settings.theme === 'dark'
                ? 'bg-[#272D38] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Тёмная
          </button>
        </div>
      </div>
    </div>
    <PWAInstallButton variant="compact" />
  </ModalShell>
);

/* ---------------- Custom Board Modal ---------------- */
interface CustomBoardModalProps {
  initialCols: number;
  initialRows: number;
  initialMines: number;
  onApply: (cols: number, rows: number, mines: number) => void;
  onClose: () => void;
}

export const CustomBoardModal: React.FC<CustomBoardModalProps> = ({
  initialCols,
  initialRows,
  initialMines,
  onApply,
  onClose,
}) => {
  const [cols, setCols] = useState(initialCols);
  const [rows, setRows] = useState(initialRows);
  const [mines, setMines] = useState(initialMines);

  const maxMines = Math.max(1, Math.floor(cols * rows * 0.85));
  const safeMines = Math.min(Math.max(1, mines), maxMines);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply(cols, rows, safeMines);
  };

  return (
    <ModalShell title="Своё поле" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="custom-cols" className="font-medium text-slate-800 dark:text-slate-200">
                Ширина
              </label>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {cols}
              </span>
            </div>
            <input
              id="custom-cols"
              type="range"
              min={6}
              max={30}
              value={cols}
              onChange={(e) => {
                const nextCols = Number(e.target.value);
                setCols(nextCols);
                setMines((prev) => Math.min(prev, Math.floor(nextCols * rows * 0.85)));
              }}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="custom-rows" className="font-medium text-slate-800 dark:text-slate-200">
                Высота
              </label>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {rows}
              </span>
            </div>
            <input
              id="custom-rows"
              type="range"
              min={6}
              max={24}
              value={rows}
              onChange={(e) => {
                const nextRows = Number(e.target.value);
                setRows(nextRows);
                setMines((prev) => Math.min(prev, Math.floor(cols * nextRows * 0.85)));
              }}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="custom-mines" className="font-medium text-slate-800 dark:text-slate-200">
                Количество мин
              </label>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {safeMines} ({Math.round((safeMines / (cols * rows)) * 100)}%)
              </span>
            </div>
            <input
              id="custom-mines"
              type="range"
              min={1}
              max={maxMines}
              value={safeMines}
              onChange={(e) => setMines(Number(e.target.value))}
              className="w-full accent-[#E03E2D] cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] font-medium rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-[13px] font-medium rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
          >
            Создать поле
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
