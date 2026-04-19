// Thud Board Setup & Utilities
// The octagonal board is a 15x15 grid with triangular corners removed.
// Each corner triangle has 15 squares (5+4+3+2+1).
// The Thudstone sits immovably at the center (7,7).

import {
  BOARD_SIZE,
  CENTER,
  CellType,
  Side,
  type Position,
  type GameState,
  GamePhase,
  GameMode,
} from '../types/game';

export { BOARD_SIZE, CENTER };

/**
 * Check if a position is within the valid octagonal board area.
 * Valid when: row+col >= 5 AND row+col <= 23 AND |row-col| <= 9
 */
export function isValidSquare(row: number, col: number): boolean {
  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return false;
  return row + col >= 5 && row + col <= 23 && Math.abs(row - col) <= 9;
}

/**
 * Check if a position is on the perimeter of the octagonal board.
 */
export function isPerimeter(row: number, col: number): boolean {
  if (!isValidSquare(row, col)) return false;

  // A square is on the perimeter if at least one of its 4-directional neighbors is invalid
  const neighbors: [number, number][] = [
    [row - 1, col],
    [row + 1, col],
    [row, col - 1],
    [row, col + 1],
    [row - 1, col - 1],
    [row + 1, col + 1],
    [row - 1, col + 1],
    [row + 1, col - 1],
  ];

  return neighbors.some(([r, c]) => !isValidSquare(r, c));
}

/**
 * Get the perimeter squares where dwarfs should not be placed initially.
 * These are the 4 perimeter squares in the same row or column as the Thudstone.
 */
function isExcludedPerimeter(row: number, col: number): boolean {
  if (!isPerimeter(row, col)) return false;
  return row === CENTER || col === CENTER;
}

/**
 * Create the initial Thud board.
 */
export function createInitialBoard(): CellType[][] {
  const board: CellType[][] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    board[r] = [];
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (!isValidSquare(r, c)) {
        board[r][c] = CellType.Invalid;
      } else {
        board[r][c] = CellType.Empty;
      }
    }
  }

  // Place Thudstone at center
  board[CENTER][CENTER] = CellType.Thudstone;

  // Place 8 trolls adjacent to the Thudstone
  const trollPositions: [number, number][] = [
    [CENTER - 1, CENTER],
    [CENTER + 1, CENTER],
    [CENTER, CENTER - 1],
    [CENTER, CENTER + 1],
    [CENTER - 1, CENTER - 1],
    [CENTER - 1, CENTER + 1],
    [CENTER + 1, CENTER - 1],
    [CENTER + 1, CENTER + 1],
  ];

  for (const [r, c] of trollPositions) {
    board[r][c] = CellType.Troll;
  }

  // Place 32 dwarfs on perimeter, excluding 4 squares aligned with Thudstone
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (isPerimeter(r, c) && !isExcludedPerimeter(r, c)) {
        board[r][c] = CellType.Dwarf;
      }
    }
  }

  return board;
}

/**
 * Create the initial game state.
 */
export function createInitialGameState(
  mode: GameMode,
  playerSide: Side = Side.Dwarfs,
  aiDifficulty: 'easy' | 'medium' | 'hard' = 'medium'
): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: Side.Dwarfs, // Dwarfs always move first
    phase: GamePhase.InProgress,
    mode,
    moveHistory: [],
    dwarfsCaptured: 0,
    trollsCaptured: 0,
    round: 1,
    round1Score: null,
    passCount: 0,
    playerSide,
    aiDifficulty,
  };
}

/**
 * Deep clone a board.
 */
export function cloneBoard(board: CellType[][]): CellType[][] {
  return board.map(row => [...row]);
}

/**
 * Count pieces on the board.
 */
export function countPieces(board: CellType[][]): { dwarfs: number; trolls: number } {
  let dwarfs = 0;
  let trolls = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === CellType.Dwarf) dwarfs++;
      if (board[r][c] === CellType.Troll) trolls++;
    }
  }
  return { dwarfs, trolls };
}

/**
 * Get all positions of a given piece type.
 */
export function getPiecePositions(board: CellType[][], pieceType: CellType): Position[] {
  const positions: Position[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === pieceType) {
        positions.push({ row: r, col: c });
      }
    }
  }
  return positions;
}

/**
 * Get adjacent positions (8-directional).
 */
export function getAdjacentPositions(pos: Position): Position[] {
  const positions: Position[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = pos.row + dr;
      const c = pos.col + dc;
      if (isValidSquare(r, c)) {
        positions.push({ row: r, col: c });
      }
    }
  }
  return positions;
}

/**
 * Check if two positions are equal.
 */
export function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}
