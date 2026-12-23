import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Board as BoardType, CellData, GameStatus, HintResult, InteractionMode } from '../types/game';
import { getNeighbors } from '../utils/minesweeper';
import { FlagIcon, MineIcon, WrongFlagIcon } from './Icons';

interface BoardProps {
  board: BoardType;
  cols: number;
  rows: number;
  status: GameStatus;
  interactionMode: InteractionMode;
  hint: HintResult | null;
  shakeKey: number;
  onCellReveal: (row: number, col: number) => void;
  onCellFlag: (row: number, col: number) => void;
  onCellChord: (row: number, col: number) => void;
}

const NUMBER_COLOR_CLASSES: Record<number, string> = {
  1: 'text-[#1D4ED8] dark:text-[#60A5FA]',
  2: 'text-[#15803D] dark:text-[#4ADE80]',
  3: 'text-[#DC2626] dark:text-[#F87171]',
  4: 'text-[#4338CA] dark:text-[#A5B4FC]',
  5: 'text-[#9A3412] dark:text-[#FB923C]',
  6: 'text-[#0F766E] dark:text-[#2DD4BF]',
  7: 'text-[#1E293B] dark:text-[#E2E8F0]',
  8: 'text-[#475569] dark:text-[#94A3B8]',
};

const CELL_GAP = 3;
const BEZEL_PAD = 10;

interface CellButtonProps {
  cell: CellData;
  cellSize: number;
  gameEnded: boolean;
  isHinted: boolean;
  hintAction?: 'reveal' | 'flag';
  isChordPreview: boolean;
  onPointerDown: (e: React.PointerEvent, row: number, col: number) => void;
  onPointerUp: (e: React.PointerEvent, row: number, col: number) => void;
  onPointerCancel: () => void;
  onContextMenu: (e: React.MouseEvent, row: number, col: number) => void;
  onClick: (e: React.MouseEvent, row: number, col: number) => void;
}

const CellButton = React.memo<CellButtonProps>(
  ({
    cell,
    cellSize,
    gameEnded,
    isHinted,
    hintAction,
    isChordPreview,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onContextMenu,
    onClick,
  }) => {
    const isCheckerEven = (cell.row + cell.col) % 2 === 0;
    const radius = Math.max(4, Math.min(8, Math.round(cellSize * 0.18)));
    const fontSize = Math.max(13, Math.round(cellSize * 0.52));
    const iconSize = Math.max(15, Math.round(cellSize * 0.56));

    const hintClass =
      isHinted && !cell.isRevealed
        ? hintAction === 'flag'
          ? 'animate-hint-mine z-10'
          : 'animate-hint-safe z-10'
        : '';

    const waveDelay = cell.isRevealed && !cell.exploded ? `${cell.revealWave * 22}ms` : undefined;

    let className =
      'relative flex items-center justify-center select-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:z-20';
    let content: React.ReactNode = null;
    let ariaLabel = `Клетка ${cell.row + 1}, ${cell.col + 1}`;

    if (cell.isRevealed) {
      if (cell.exploded) {
        className += ' bg-[#C8282B] text-white shadow-inner animate-mine-pop';
        content = (
          <span style={{ width: iconSize, height: iconSize }} className="flex items-center justify-center">
            <MineIcon className="w-full h-full" />
          </span>
        );
        ariaLabel += ', подорванная мина';
      } else if (cell.isMine) {
        className += isCheckerEven ? ' tile-revealed-a text-slate-800 dark:text-slate-200' : ' tile-revealed-b text-slate-800 dark:text-slate-200';
        content = (
          <span style={{ width: iconSize * 0.92, height: iconSize * 0.92 }} className="flex items-center justify-center opacity-90">
            <MineIcon className="w-full h-full" />
          </span>
        );
        ariaLabel += ', мина';
      } else {
        className += isCheckerEven ? ' tile-revealed-a' : ' tile-revealed-b';
        className += ' animate-tile-reveal';
        if (cell.adjacentMines > 0) {
          className += ` font-display font-bold tabular-nums leading-none cursor-default ${NUMBER_COLOR_CLASSES[cell.adjacentMines] ?? ''}`;
          if (!gameEnded) {
            className += ' hover:brightness-95 dark:hover:brightness-125';
          }
          content = cell.adjacentMines;
          ariaLabel += `, рядом мин: ${cell.adjacentMines}`;
        } else {
          className += ' cursor-default';
          ariaLabel += ', пусто';
        }
      }
    } else {
      className += ` tile-covered ${isChordPreview ? 'tile-chord-preview' : ''} ${hintClass}`;
      className += gameEnded ? ' cursor-default opacity-95' : ' cursor-pointer';

      if (cell.wrongFlag) {
        content = (
          <span style={{ width: iconSize, height: iconSize }} className="flex items-center justify-center">
            <WrongFlagIcon className="w-full h-full" />
          </span>
        );
        ariaLabel += ', ошибочный флаг';
      } else if (cell.mark === 'flag') {
        content = (
          <span
            style={{ width: iconSize, height: iconSize }}
            className="flex items-center justify-center animate-flag-drop"
          >
            <FlagIcon className="w-full h-full" />
          </span>
        );
        ariaLabel += ', флаг';
      } else if (cell.mark === 'question') {
        content = (
          <span
            style={{ fontSize: Math.round(fontSize * 0.92) }}
            className="font-display font-semibold text-slate-600 dark:text-slate-300 leading-none"
          >
            ?
          </span>
        );
        ariaLabel += ', вопрос';
      } else {
        ariaLabel += ', закрыта';
      }
    }

    return (
      <button
        type="button"
        aria-label={ariaLabel}
        style={{
          width: cellSize,
          height: cellSize,
          borderRadius: radius,
          fontSize,
          animationDelay: waveDelay,
        }}
        className={className}
        onPointerDown={(e) => onPointerDown(e, cell.row, cell.col)}
        onPointerUp={(e) => onPointerUp(e, cell.row, cell.col)}
        onPointerCancel={onPointerCancel}
        onContextMenu={(e) => onContextMenu(e, cell.row, cell.col)}
        onClick={(e) => onClick(e, cell.row, cell.col)}
      >
        {content}
      </button>
    );
  }
);

CellButton.displayName = 'CellButton';

export const Board: React.FC<BoardProps> = ({
  board,
  cols,
  rows,
  status,
  interactionMode,
  hint,
  shakeKey,
  onCellReveal,
  onCellFlag,
  onCellChord,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(1120);
  const [chordCenter, setChordCenter] = useState<[number, number] | null>(null);

  // Track long-press on touch devices to place/remove flags smoothly
  const longPressTimerRef = useRef<number | null>(null);
  const longPressFiredRef = useRef<boolean>(false);
  const suppressClickRef = useRef<boolean>(false);

  const gameEnded = status === 'won' || status === 'lost';

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const update = () => {
      setContainerWidth(el.clientWidth || 1120);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Compute crisp integer tile size tailored to board dimensions & available viewport width
  const cellSize = useMemo(() => {
    const usableWidth = Math.max(280, containerWidth - BEZEL_PAD * 2 - 4);
    const totalGaps = (cols - 1) * CELL_GAP;
    const fitWidth = Math.floor((usableWidth - totalGaps) / cols);

    // Ideal comfortable target sizes per board density
    let idealMax = 54;
    if (cols >= 24) idealMax = 35;
    else if (cols >= 16) idealMax = 41;
    else if (cols >= 12) idealMax = 46;

    // Keep tiles comfortably tappable on mobile even if wide board scrolls horizontally
    const minTouchSize = cols <= 10 ? 36 : cols >= 20 ? 32 : 34;
    return Math.max(minTouchSize, Math.min(idealMax, fitWidth));
  }, [containerWidth, cols]);

  const chordPreviewSet = useMemo(() => {
    const set = new Set<string>();
    if (!chordCenter || gameEnded) return set;
    const [r, c] = chordCenter;
    for (const [nr, nc] of getNeighbors(rows, cols, r, c)) {
      const cell = board[nr]?.[nc];
      if (cell && !cell.isRevealed && cell.mark === 'none') {
        set.add(`${nr},${nc}`);
      }
    }
    return set;
  }, [board, chordCenter, cols, gameEnded, rows]);

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const resetPreview = () => {
      setChordCenter(null);
      clearLongPress();
    };
    window.addEventListener('pointerup', resetPreview);
    window.addEventListener('pointercancel', resetPreview);
    return () => {
      window.removeEventListener('pointerup', resetPreview);
      window.removeEventListener('pointercancel', resetPreview);
      clearLongPress();
    };
  }, [clearLongPress]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, row: number, col: number) => {
      if (gameEnded) return;

      const cell = board[row][col];

      // Middle click directly triggers chord
      if (e.button === 1) {
        e.preventDefault();
        if (cell.isRevealed && cell.adjacentMines > 0) {
          onCellChord(row, col);
        }
        return;
      }

      // Left press on revealed number previews unflagged neighbors
      if (e.button === 0 && cell.isRevealed && cell.adjacentMines > 0) {
        setChordCenter([row, col]);
        return;
      }

      // Long-press to flag on touch screens
      if (e.pointerType === 'touch' && !cell.isRevealed) {
        longPressFiredRef.current = false;
        clearLongPress();
        longPressTimerRef.current = window.setTimeout(() => {
          longPressFiredRef.current = true;
          suppressClickRef.current = true;
          if (navigator.vibrate) {
            try {
              navigator.vibrate(14);
            } catch {
              // Ignore vibration errors
            }
          }
          onCellFlag(row, col);
        }, 360);
      }
    },
    [board, clearLongPress, gameEnded, onCellChord, onCellFlag]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent, _row: number, _col: number) => {
      clearLongPress();
      setChordCenter(null);
      if (e.pointerType === 'touch' && longPressFiredRef.current) {
        longPressFiredRef.current = false;
        // Let onClick skip cleanly
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 40);
      }
    },
    [clearLongPress]
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, row: number, col: number) => {
      e.preventDefault();
      if (gameEnded) return;
      const cell = board[row][col];
      if (!cell.isRevealed) {
        onCellFlag(row, col);
      }
    },
    [board, gameEnded, onCellFlag]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent, row: number, col: number) => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false;
        return;
      }
      if (gameEnded) return;

      const cell = board[row][col];

      // Clicking a revealed number chords its neighbors
      if (cell.isRevealed) {
        if (cell.adjacentMines > 0) {
          onCellChord(row, col);
        }
        return;
      }

      if (e.shiftKey || interactionMode === 'flag') {
        onCellFlag(row, col);
      } else {
        onCellReveal(row, col);
      }
    },
    [board, gameEnded, interactionMode, onCellChord, onCellFlag, onCellReveal]
  );

  const boardPixelWidth = cols * cellSize + (cols - 1) * CELL_GAP + BEZEL_PAD * 2;
  const shouldScroll = boardPixelWidth > containerWidth;

  return (
    <div ref={wrapperRef} className="w-full flex justify-center">
      <div
        className={`board-scroll max-w-full overflow-x-auto pb-1 ${shouldScroll ? 'w-full flex justify-start' : 'flex justify-center'}`}
      >
        <div
          key={shakeKey}
          className={`board-well inline-grid rounded-2xl border border-slate-300/70 dark:border-white/[0.06] ${
            interactionMode === 'flag' && !gameEnded ? 'board-well-flag-mode' : ''
          } ${shakeKey > 0 && status === 'lost' ? 'animate-board-shake' : ''}`}
          style={{
            padding: BEZEL_PAD,
            gap: CELL_GAP,
            gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
          }}
          role="grid"
          aria-label="Игровое поле Сапёра"
          onContextMenu={(e) => e.preventDefault()}
        >
          {board.map((row) =>
            row.map((cell) => (
              <CellButton
                key={`${cell.row}-${cell.col}`}
                cell={cell}
                cellSize={cellSize}
                gameEnded={gameEnded}
                isHinted={!!hint && hint.row === cell.row && hint.col === cell.col}
                hintAction={hint?.action}
                isChordPreview={chordPreviewSet.has(`${cell.row},${cell.col}`)}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={clearLongPress}
                onContextMenu={handleContextMenu}
                onClick={handleClick}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
