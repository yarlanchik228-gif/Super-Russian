import { Board, CellData, HintResult } from '../types/game';

const NEIGHBORS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
] as const;

export function createEmptyBoard(rows: number, cols: number): Board {
  const board: Board = [];
  for (let r = 0; r < rows; r++) {
    const row: CellData[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        row: r,
        col: c,
        isMine: false,
        isRevealed: false,
        mark: 'none',
        adjacentMines: 0,
        exploded: false,
        wrongFlag: false,
        revealWave: 0,
      });
    }
    board.push(row);
  }
  return board;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

export function getNeighbors(rows: number, cols: number, r: number, c: number): Array<[number, number]> {
  const result: Array<[number, number]> = [];
  for (const [dr, dc] of NEIGHBORS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      result.push([nr, nc]);
    }
  }
  return result;
}

/**
 * Generates mines strictly after the first click so the initial click
 * is always safe—and preferably opens a clean 3×3 clearing.
 */
export function populateMines(
  board: Board,
  mineCount: number,
  safeRow: number,
  safeCol: number
): Board {
  const rows = board.length;
  const cols = board[0].length;
  const next = cloneBoard(board);
  const totalCells = rows * cols;
  const clampedMines = Math.max(1, Math.min(mineCount, totalCells - 1));

  // Prefer keeping the entire 3x3 neighborhood around first click clear
  const protectedKeys = new Set<string>();
  protectedKeys.add(`${safeRow},${safeCol}`);

  const wantsFullSafeZone = totalCells - clampedMines >= 9;
  if (wantsFullSafeZone) {
    for (const [nr, nc] of getNeighbors(rows, cols, safeRow, safeCol)) {
      protectedKeys.add(`${nr},${nc}`);
    }
  }

  const candidates: Array<[number, number]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!protectedKeys.has(`${r},${c}`)) {
        candidates.push([r, c]);
      }
    }
  }

  // Fisher-Yates shuffle for uniform unbiased mine placement
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  for (let i = 0; i < Math.min(clampedMines, candidates.length); i++) {
    const [r, c] = candidates[i];
    next[r][c].isMine = true;
  }

  // If 3x3 protection left fewer candidates than mines, spill safely outside clicked cell
  if (candidates.length < clampedMines) {
    const fallback: Array<[number, number]> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r !== safeRow || c !== safeCol) && !next[r][c].isMine) {
          fallback.push([r, c]);
        }
      }
    }
    for (let i = fallback.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [fallback[i], fallback[j]] = [fallback[j], fallback[i]];
    }
    const remaining = clampedMines - candidates.length;
    for (let i = 0; i < remaining; i++) {
      const [r, c] = fallback[i];
      next[r][c].isMine = true;
    }
  }

  // Compute adjacent counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (next[r][c].isMine) continue;
      let count = 0;
      for (const [nr, nc] of getNeighbors(rows, cols, r, c)) {
        if (next[nr][nc].isMine) count++;
      }
      next[r][c].adjacentMines = count;
    }
  }

  return next;
}

export interface RevealOutcome {
  board: Board;
  revealedCount: number;
  hitMine: boolean;
  won: boolean;
}

export function revealCell(board: Board, startRow: number, startCol: number): RevealOutcome {
  const rows = board.length;
  const cols = board[0].length;
  const next = cloneBoard(board);
  const startCell = next[startRow][startCol];

  if (startCell.isRevealed || startCell.mark === 'flag') {
    return { board: next, revealedCount: 0, hitMine: false, won: false };
  }

  if (startCell.isMine) {
    startCell.isRevealed = true;
    startCell.exploded = true;
    revealAllOnDefeat(next);
    return { board: next, revealedCount: 1, hitMine: true, won: false };
  }

  // BFS flood-fill tracking Manhattan wave distance for crisp visual cascade
  const queue: Array<[number, number, number]> = [[startRow, startCol, 0]];
  const visited = new Set<string>([`${startRow},${startCol}`]);
  let revealedCount = 0;

  while (queue.length > 0) {
    const [r, c, depth] = queue.shift()!;
    const cell = next[r][c];
    if (cell.isRevealed || cell.mark === 'flag') continue;

    cell.isRevealed = true;
    cell.mark = 'none';
    cell.revealWave = Math.min(depth, 10);
    revealedCount++;

    if (cell.adjacentMines === 0) {
      for (const [nr, nc] of getNeighbors(rows, cols, r, c)) {
        const key = `${nr},${nc}`;
        if (!visited.has(key) && !next[nr][nc].isRevealed && next[nr][nc].mark !== 'flag') {
          visited.add(key);
          queue.push([nr, nc, depth + 1]);
        }
      }
    }
  }

  const won = checkWin(next);
  if (won) {
    flagAllMinesOnWin(next);
  }

  return { board: next, revealedCount, hitMine: false, won };
}

export function chordReveal(board: Board, row: number, col: number): RevealOutcome & { canChord: boolean } {
  const rows = board.length;
  const cols = board[0].length;
  const center = board[row][col];

  if (!center.isRevealed || center.adjacentMines === 0) {
    return { board, revealedCount: 0, hitMine: false, won: false, canChord: false };
  }

  const neighbors = getNeighbors(rows, cols, row, col);
  let flagCount = 0;
  const unflaggedHidden: Array<[number, number]> = [];

  for (const [nr, nc] of neighbors) {
    const nCell = board[nr][nc];
    if (nCell.mark === 'flag') {
      flagCount++;
    } else if (!nCell.isRevealed) {
      unflaggedHidden.push([nr, nc]);
    }
  }

  if (flagCount !== center.adjacentMines || unflaggedHidden.length === 0) {
    return { board, revealedCount: 0, hitMine: false, won: false, canChord: false };
  }

  let currentBoard = cloneBoard(board);
  let totalRevealed = 0;
  let hitAnyMine = false;

  for (const [nr, nc] of unflaggedHidden) {
    if (currentBoard[nr][nc].isRevealed || currentBoard[nr][nc].mark === 'flag') continue;
    const cell = currentBoard[nr][nc];
    if (cell.isMine) {
      cell.isRevealed = true;
      cell.exploded = true;
      hitAnyMine = true;
      totalRevealed++;
    } else {
      const outcome = revealCell(currentBoard, nr, nc);
      currentBoard = outcome.board;
      totalRevealed += outcome.revealedCount;
    }
  }

  if (hitAnyMine) {
    revealAllOnDefeat(currentBoard);
    return { board: currentBoard, revealedCount: totalRevealed, hitMine: true, won: false, canChord: true };
  }

  const won = checkWin(currentBoard);
  if (won) {
    flagAllMinesOnWin(currentBoard);
  }

  return { board: currentBoard, revealedCount: totalRevealed, hitMine: false, won, canChord: true };
}

export function revealAllOnDefeat(board: Board): void {
  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine && cell.mark !== 'flag') {
        cell.isRevealed = true;
      } else if (!cell.isMine && cell.mark === 'flag') {
        cell.wrongFlag = true;
      }
    }
  }
}

export function flagAllMinesOnWin(board: Board): void {
  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine) {
        cell.mark = 'flag';
      }
    }
  }
}

export function checkWin(board: Board): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && !cell.isRevealed) {
        return false;
      }
    }
  }
  return true;
}

export function countFlags(board: Board): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell.mark === 'flag') count++;
    }
  }
  return count;
}

export function countRevealedSafe(board: Board): { revealed: number; totalSafe: number } {
  let revealed = 0;
  let totalSafe = 0;
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine) {
        totalSafe++;
        if (cell.isRevealed) revealed++;
      }
    }
  }
  return { revealed, totalSafe };
}

/**
 * Calculates classic Minesweeper 3BV (Bechtel's Board Benchmark Value),
 * the minimum number of clicks required to win without flags.
 */
export function calculate3BV(board: Board): number {
  const rows = board.length;
  const cols = board[0].length;
  const visited = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
  let score = 0;

  // Count connected zero regions
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (!cell.isMine && cell.adjacentMines === 0 && !visited[r][c]) {
        score++;
        const stack: Array<[number, number]> = [[r, c]];
        visited[r][c] = true;
        while (stack.length > 0) {
          const [cr, cc] = stack.pop()!;
          for (const [nr, nc] of getNeighbors(rows, cols, cr, cc)) {
            if (!visited[nr][nc] && !board[nr][nc].isMine) {
              visited[nr][nc] = true;
              if (board[nr][nc].adjacentMines === 0) {
                stack.push([nr, nc]);
              }
            }
          }
        }
      }
    }
  }

  // Add isolated numbered cells not touched by any zero region
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!board[r][c].isMine && !visited[r][c]) {
        score++;
      }
    }
  }

  return score;
}

/**
 * Constraint-based logical hint solver.
 * Checks single-cell rules, pairwise subset subtraction, and falls back
 * to choosing a safe cell only when pure logic hits a guess state.
 */
export function findHint(board: Board, hasStarted: boolean): HintResult | null {
  const rows = board.length;
  const cols = board[0].length;

  if (!hasStarted) {
    const centerR = Math.floor(rows / 2);
    const centerC = Math.floor(cols / 2);
    return {
      row: centerR,
      col: centerC,
      action: 'reveal',
      reason: 'first',
      message: 'Начните с центра поля — первый ход всегда безопасен',
    };
  }

  interface Constraint {
    cells: string[];
    minesLeft: number;
  }

  const constraints: Constraint[] = [];
  const knownFlags = new Set<string>();
  const hiddenCoords: Array<[number, number]> = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (!cell.isRevealed) {
        if (cell.mark === 'flag') {
          knownFlags.add(`${r},${c}`);
        } else {
          hiddenCoords.push([r, c]);
        }
      }
    }
  }

  if (hiddenCoords.length === 0) return null;

  // Check for misplaced flags first if player flagged a safe cell
  // (Only help with unrevealed logic so solver stays fair!)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (!cell.isRevealed || cell.adjacentMines === 0) continue;

      const neighbors = getNeighbors(rows, cols, r, c);
      const hidden: string[] = [];
      let flaggedCount = 0;

      for (const [nr, nc] of neighbors) {
        const nCell = board[nr][nc];
        if (nCell.mark === 'flag') {
          flaggedCount++;
        } else if (!nCell.isRevealed) {
          hidden.push(`${nr},${nc}`);
        }
      }

      if (hidden.length === 0) continue;
      const minesLeft = cell.adjacentMines - flaggedCount;

      // Single-cell rule: all hidden neighbors are safe
      if (minesLeft === 0) {
        const [hr, hc] = hidden[0].split(',').map(Number);
        if (!board[hr][hc].isMine) {
          return {
            row: hr,
            col: hc,
            action: 'reveal',
            reason: 'logic',
            message: 'Рядом уже отмечены все мины — эту клетку можно открыть',
          };
        }
      }

      // Single-cell rule: all hidden neighbors are mines
      if (minesLeft === hidden.length) {
        const [hr, hc] = hidden[0].split(',').map(Number);
        if (board[hr][hc].isMine) {
          return {
            row: hr,
            col: hc,
            action: 'flag',
            reason: 'logic',
            message: 'По соседней цифре здесь гарантированно находится мина',
          };
        }
      }

      if (minesLeft > 0) {
        constraints.push({ cells: hidden, minesLeft });
      }
    }
  }

  // Pairwise subset subtraction rule: if A ⊂ B then (B \ A) has (minesB - minesA) mines
  for (let i = 0; i < constraints.length; i++) {
    const a = constraints[i];
    const setA = new Set(a.cells);

    for (let j = 0; j < constraints.length; j++) {
      if (i === j) continue;
      const b = constraints[j];
      if (b.cells.length <= a.cells.length) continue;

      let isSubset = true;
      for (const key of a.cells) {
        if (!b.cells.includes(key)) {
          isSubset = false;
          break;
        }
      }
      if (!isSubset) continue;

      const diff = b.cells.filter((key) => !setA.has(key));
      const diffMines = b.minesLeft - a.minesLeft;

      if (diffMines === 0 && diff.length > 0) {
        const [hr, hc] = diff[0].split(',').map(Number);
        if (!board[hr][hc].isMine) {
          return {
            row: hr,
            col: hc,
            action: 'reveal',
            reason: 'logic',
            message: 'По логике соседних цифр эта клетка точно безопасна',
          };
        }
      }

      if (diffMines === diff.length && diff.length > 0) {
        const [hr, hc] = diff[0].split(',').map(Number);
        if (board[hr][hc].isMine) {
          return {
            row: hr,
            col: hc,
            action: 'flag',
            reason: 'logic',
            message: 'Пересечение соседних цифр указывает на мину здесь',
          };
        }
      }
    }
  }

  // Fallback: prefer an actually safe cell on the frontier so the user never gets trolled
  const safeFrontier = hiddenCoords.filter(([r, c]) => {
    if (board[r][c].isMine) return false;
    return getNeighbors(rows, cols, r, c).some(([nr, nc]) => board[nr][nc].isRevealed);
  });

  if (safeFrontier.length > 0) {
    const [hr, hc] = safeFrontier[Math.floor(Math.random() * safeFrontier.length)];
    return {
      row: hr,
      col: hc,
      action: 'reveal',
      reason: 'guess',
      message: 'Точного вывода нет — подсказываем безопасную клетку у границы',
    };
  }

  const anySafe = hiddenCoords.filter(([r, c]) => !board[r][c].isMine);
  if (anySafe.length > 0) {
    const [hr, hc] = anySafe[Math.floor(Math.random() * anySafe.length)];
    return {
      row: hr,
      col: hc,
      action: 'reveal',
      reason: 'guess',
      message: 'Точного вывода нет — попробуйте эту безопасную клетку',
    };
  }

  return null;
}

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.min(seconds, 5999));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
