import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Board } from './components/Board';
import { ConfettiBurst } from './components/ConfettiBurst';
import { Hud } from './components/Hud';
import { PineMark } from './components/Icons';
import { MobileDock } from './components/MobileDock';
import { CustomBoardModal, RulesModal, SettingsModal, StatsModal } from './components/Modals';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { Snowfall } from './components/Snowfall';
import {
  Board as BoardType,
  DIFFICULTY_PRESETS,
  DifficultyId,
  GameStatus,
  HintResult,
  InteractionMode,
  StatsMap,
  UserSettings,
} from './types/game';
import {
  calculate3BV,
  chordReveal,
  cloneBoard,
  countFlags,
  countRevealedSafe,
  createEmptyBoard,
  findHint,
  populateMines,
  revealCell,
} from './utils/minesweeper';
import { soundEngine } from './utils/sound';
import { defaultStats, loadSettings, loadStats, saveSettings, saveStats } from './utils/storage';

type ActiveModal = 'rules' | 'stats' | 'settings' | 'custom' | null;

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [stats, setStats] = useState<StatsMap>(() => loadStats());

  const [difficultyId, setDifficultyId] = useState<DifficultyId>('intermediate');
  const [cols, setCols] = useState<number>(DIFFICULTY_PRESETS.intermediate.cols);
  const [rows, setRows] = useState<number>(DIFFICULTY_PRESETS.intermediate.rows);
  const [totalMines, setTotalMines] = useState<number>(DIFFICULTY_PRESETS.intermediate.mines);

  const [board, setBoard] = useState<BoardType>(() =>
    createEmptyBoard(DIFFICULTY_PRESETS.intermediate.rows, DIFFICULTY_PRESETS.intermediate.cols)
  );
  const [status, setStatus] = useState<GameStatus>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('reveal');
  const [hint, setHint] = useState<HintResult | null>(null);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [board3BV, setBoard3BV] = useState<number | null>(null);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [confettiKey, setConfettiKey] = useState<number>(0);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    soundEngine.setEnabled(settings.soundEnabled);
    saveSettings(settings);
  }, [settings]);

  // Accurate elapsed game timer
  useEffect(() => {
    if (status === 'playing') {
      if (startTimeRef.current === null) {
        startTimeRef.current = Date.now() - elapsedSeconds * 1000;
      }
      timerRef.current = window.setInterval(() => {
        if (startTimeRef.current !== null) {
          setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
        }
      }, 250);
    } else if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [status]);

  const startNewGame = useCallback((nextCols: number, nextRows: number, nextMines: number, nextId: DifficultyId) => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    startTimeRef.current = null;
    setDifficultyId(nextId);
    setCols(nextCols);
    setRows(nextRows);
    setTotalMines(nextMines);
    setBoard(createEmptyBoard(nextRows, nextCols));
    setStatus('idle');
    setElapsedSeconds(0);
    setHint(null);
    setHintsUsed(0);
    setIsNewRecord(false);
    setBoard3BV(null);
    setInteractionMode('reveal');
  }, []);

  const handleRestart = useCallback(() => {
    startNewGame(cols, rows, totalMines, difficultyId);
  }, [cols, difficultyId, rows, startNewGame, totalMines]);

  const handleSelectDifficulty = useCallback(
    (id: DifficultyId) => {
      if (id === 'custom') {
        setActiveModal('custom');
        return;
      }
      const preset = DIFFICULTY_PRESETS[id];
      startNewGame(preset.cols, preset.rows, preset.mines, id);
    },
    [startNewGame]
  );

  const recordOutcome = useCallback(
    (won: boolean, finalTime: number, currentBoard: BoardType) => {
      setBoard3BV(calculate3BV(currentBoard));

      if (difficultyId === 'custom') {
        setIsNewRecord(false);
        return;
      }

      setStats((prev) => {
        const entry = prev[difficultyId];
        const nextStreak = won ? entry.currentStreak + 1 : 0;
        const beatRecord = won && (entry.bestTime === null || finalTime < entry.bestTime);
        if (beatRecord) {
          setIsNewRecord(true);
        }
        const nextStats: StatsMap = {
          ...prev,
          [difficultyId]: {
            played: entry.played + 1,
            won: entry.won + (won ? 1 : 0),
            bestTime: beatRecord ? finalTime : entry.bestTime,
            currentStreak: nextStreak,
            bestStreak: Math.max(entry.bestStreak, nextStreak),
          },
        };
        saveStats(nextStats);
        return nextStats;
      });
    },
    [difficultyId]
  );

  const handleCellReveal = useCallback(
    (row: number, col: number) => {
      if (status === 'won' || status === 'lost') return;

      let workingBoard = board;
      let startedNow = false;

      if (status === 'idle') {
        if (board[row][col].mark === 'flag') return;
        workingBoard = populateMines(board, totalMines, row, col);
        startTimeRef.current = Date.now();
        startedNow = true;
        setStatus('playing');
      }

      const outcome = revealCell(workingBoard, row, col);
      setBoard(outcome.board);
      setHint(null);

      if (outcome.hitMine) {
        const finalTime = startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : elapsedSeconds;
        setElapsedSeconds(finalTime);
        setStatus('lost');
        setShakeKey((k) => k + 1);
        soundEngine.playExplosion();
        recordOutcome(false, finalTime, outcome.board);
        return;
      }

      if (outcome.won) {
        const finalTime = startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : elapsedSeconds;
        setElapsedSeconds(finalTime);
        setStatus('won');
        setConfettiKey((k) => k + 1);
        soundEngine.playVictory();
        recordOutcome(true, finalTime, outcome.board);
        return;
      }

      if (outcome.revealedCount > 0 || startedNow) {
        soundEngine.playReveal(outcome.revealedCount);
      }
    },
    [board, elapsedSeconds, recordOutcome, status, totalMines]
  );

  const handleCellFlag = useCallback(
    (row: number, col: number) => {
      if (status === 'won' || status === 'lost') return;
      const target = board[row][col];
      if (target.isRevealed) return;

      const next = cloneBoard(board);
      const cell = next[row][col];

      if (cell.mark === 'none') {
        cell.mark = 'flag';
        soundEngine.playFlag(true);
      } else if (cell.mark === 'flag') {
        cell.mark = settings.allowQuestionMarks ? 'question' : 'none';
        soundEngine.playFlag(false);
      } else {
        cell.mark = 'none';
        soundEngine.playFlag(false);
      }

      setBoard(next);
      if (hint && hint.row === row && hint.col === col && cell.mark === 'flag' && hint.action === 'flag') {
        setHint(null);
      }
    },
    [board, hint, settings.allowQuestionMarks, status]
  );

  const handleCellChord = useCallback(
    (row: number, col: number) => {
      if (status !== 'playing') return;
      const outcome = chordReveal(board, row, col);
      if (!outcome.canChord) return;

      setBoard(outcome.board);
      setHint(null);

      if (outcome.hitMine) {
        const finalTime = startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : elapsedSeconds;
        setElapsedSeconds(finalTime);
        setStatus('lost');
        setShakeKey((k) => k + 1);
        soundEngine.playExplosion();
        recordOutcome(false, finalTime, outcome.board);
        return;
      }

      if (outcome.won) {
        const finalTime = startTimeRef.current ? Math.floor((Date.now() - startTimeRef.current) / 1000) : elapsedSeconds;
        setElapsedSeconds(finalTime);
        setStatus('won');
        setConfettiKey((k) => k + 1);
        soundEngine.playVictory();
        recordOutcome(true, finalTime, outcome.board);
        return;
      }

      if (outcome.revealedCount > 0) {
        soundEngine.playReveal(outcome.revealedCount);
      }
    },
    [board, elapsedSeconds, recordOutcome, status]
  );

  const handleHint = useCallback(() => {
    if (status === 'won' || status === 'lost') return;
    const found = findHint(board, status === 'playing');
    if (found) {
      setHint(found);
      setHintsUsed((prev) => prev + 1);
      soundEngine.playHint();
    }
  }, [board, status]);

  const handleUpdateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleApplyCustom = useCallback(
    (nextCols: number, nextRows: number, nextMines: number) => {
      setSettings((prev) => ({
        ...prev,
        customConfig: { cols: nextCols, rows: nextRows, mines: nextMines },
      }));
      setActiveModal(null);
      startNewGame(nextCols, nextRows, nextMines, 'custom');
    },
    [startNewGame]
  );

  const handleResetStats = useCallback(() => {
    const empty = defaultStats();
    setStats(empty);
    saveStats(empty);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeModal !== null) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toLowerCase();
      if (key === 'r' || key === 'к') {
        e.preventDefault();
        handleRestart();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setInteractionMode((prev) => (prev === 'reveal' ? 'flag' : 'reveal'));
      } else if (key === 'h' || key === 'р') {
        e.preventDefault();
        handleHint();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, handleHint, handleRestart]);

  const minesRemaining = useMemo(() => totalMines - countFlags(board), [board, totalMines]);

  const { revealed: revealedSafe, totalSafe } = useMemo(() => {
    if (status === 'idle') {
      return { revealed: 0, totalSafe: rows * cols - totalMines };
    }
    return countRevealedSafe(board);
  }, [board, cols, rows, status, totalMines]);

  const bestTime = difficultyId === 'custom' ? null : stats[difficultyId].bestTime;

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900 dark:text-[#EAF0F6] transition-colors duration-200">
      <Snowfall enabled={settings.snowEnabled} theme={settings.theme} />
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="relative z-10 w-full bg-white/80 dark:bg-[#0F1721]/85 backdrop-blur-md">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Brand wordmark with minimal spruce icon */}
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] rounded-md"
          >
            <PineMark className="w-5 h-5 shrink-0" />
            <span>Сапёр</span>
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="flex items-center gap-3.5 sm:gap-7 text-[13px] sm:text-sm font-medium text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={() => setActiveModal('rules')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Правила
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('stats')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Рекорды
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('settings')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Настройки
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Новая игра"
            className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2 text-[13px] font-medium rounded-xl bg-[#14532D] dark:bg-[#22A06B] text-white hover:bg-[#166534] dark:hover:bg-[#1F9161] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Новая игра</span>
          </button>
        </div>
        {/* Subtle festive hairline garland */}
        <div className="winter-garland-line w-full" aria-hidden="true" />
      </header>

      {/* Main Game Workspace (extra bottom padding on mobile for sticky thumb dock) */}
      <main className="relative z-10 flex-1 w-full max-w-[1240px] mx-auto px-3.5 sm:px-6 pt-4 pb-28 sm:py-8 flex flex-col items-center gap-5 sm:gap-6">
        <Hud
          difficultyId={difficultyId}
          cols={cols}
          rows={rows}
          minesRemaining={minesRemaining}
          totalMines={totalMines}
          elapsedSeconds={elapsedSeconds}
          revealedSafe={revealedSafe}
          totalSafe={totalSafe}
          status={status}
          interactionMode={interactionMode}
          soundEnabled={settings.soundEnabled}
          snowEnabled={settings.snowEnabled}
          theme={settings.theme}
          bestTime={bestTime}
          isNewRecord={isNewRecord}
          board3BV={board3BV}
          hint={hint}
          hintsUsed={hintsUsed}
          onSelectDifficulty={handleSelectDifficulty}
          onToggleMode={setInteractionMode}
          onHint={handleHint}
          onToggleSound={() => handleUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          onToggleSnow={() => handleUpdateSettings({ snowEnabled: !settings.snowEnabled })}
          onToggleTheme={() =>
            handleUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
          }
          onRestart={handleRestart}
        />

        {/* Focal Anchor: Tactile Board */}
        <div className="w-full flex flex-col items-center justify-center pt-0.5 pb-2">
          <Board
            board={board}
            cols={cols}
            rows={rows}
            status={status}
            interactionMode={interactionMode}
            hint={hint}
            shakeKey={shakeKey}
            onCellReveal={handleCellReveal}
            onCellFlag={handleCellFlag}
            onCellChord={handleCellChord}
          />
        </div>

        <PWAInstallButton variant="banner" />
      </main>

      <OfflineIndicator />

      {/* Quiet instructional footer (hidden on mobile where thumb dock lives) */}
      <footer className="relative z-10 hidden sm:block w-full border-t border-slate-200/70 dark:border-white/[0.05] py-4 px-6">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 text-center">
          <span>ЛКМ — открыть</span>
          <span aria-hidden="true">·</span>
          <span>ПКМ или удержание — флаг</span>
          <span aria-hidden="true">·</span>
          <span>Клик по числу — аккорд</span>
          <span aria-hidden="true">·</span>
          <span>R — заново</span>
          <span aria-hidden="true">·</span>
          <span>H — подсказка</span>
        </div>
      </footer>

      {/* Mobile thumb-friendly bottom dock */}
      <MobileDock
        interactionMode={interactionMode}
        minesRemaining={minesRemaining}
        status={status}
        onSelectMode={setInteractionMode}
        onHint={handleHint}
        onRestart={handleRestart}
      />

      {/* Modals */}
      {activeModal === 'rules' && <RulesModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'stats' && (
        <StatsModal
          stats={stats}
          onResetStats={handleResetStats}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'custom' && (
        <CustomBoardModal
          initialCols={settings.customConfig.cols}
          initialRows={settings.customConfig.rows}
          initialMines={settings.customConfig.mines}
          onApply={handleApplyCustom}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
