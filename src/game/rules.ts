// Thud Game Rules - Move validation, captures, and game state transitions
// Implements Classic Thud rules as described in Pratchett's Thud! and official rules

import {
  BOARD_SIZE,
  CellType,
  Side,
  GamePhase,
  type Position,
  type Move,
  type GameState,
  type GameScore,
} from '../types/game';
import {
  isValidSquare,
  cloneBoard,
  countPieces,
  getPiecePositions,
  getAdjacentPositions,
  positionsEqual,
} from './board';

// Direction vectors for 8 directions: N, NE, E, SE, S, SW, W, NW
const DIRECTIONS: [number, number][] = [
  [-1, 0], [-1, 1], [0, 1], [1, 1],
  [1, 0], [1, -1], [0, -1], [-1, -1],
];

/**
 * Get all valid moves for the current side.
 */
export function getValidMoves(state: GameState): Move[] {
  if (state.phase !== GamePhase.InProgress) return [];

  if (state.currentTurn === Side.Dwarfs) {
    return getDwarfMoves(state.board);
  } else {
    return getTrollMoves(state.board);
  }
}

/**
 * Get all valid dwarf moves (regular moves and hurls).
 */
function getDwarfMoves(board: CellType[][]): Move[] {
  const moves: Move[] = [];
  const dwarfs = getPiecePositions(board, CellType.Dwarf);

  for (const dwarf of dwarfs) {
    // Regular moves (queen-like movement)
    for (const [dr, dc] of DIRECTIONS) {
      for (let dist = 1; dist < BOARD_SIZE; dist++) {
        const nr = dwarf.row + dr * dist;
        const nc = dwarf.col + dc * dist;
        if (!isValidSquare(nr, nc)) break;
        if (board[nr][nc] !== CellType.Empty) break;
        moves.push({
          from: dwarf,
          to: { row: nr, col: nc },
          type: 'move',
          captures: [],
        });
      }
    }

    // Hurl: line of adjacent dwarfs can hurl the front dwarf toward a troll
    for (const [dr, dc] of DIRECTIONS) {
      const lineLength = countLineOfPieces(board, dwarf, -dr, -dc, CellType.Dwarf) + 1;
      // The dwarf can be hurled in direction (dr, dc) up to lineLength squares
      for (let dist = 1; dist <= lineLength; dist++) {
        const nr = dwarf.row + dr * dist;
        const nc = dwarf.col + dc * dist;
        if (!isValidSquare(nr, nc)) break;
        if (board[nr][nc] === CellType.Empty) continue; // Hurls only matter if landing on troll
        if (board[nr][nc] === CellType.Troll) {
          moves.push({
            from: dwarf,
            to: { row: nr, col: nc },
            type: 'hurl',
            captures: [{ row: nr, col: nc }],
          });
          break;
        }
        break; // Can't go through other pieces
      }
    }
  }

  return moves;
}

/**
 * Get all valid troll moves (regular moves and shoves).
 */
function getTrollMoves(board: CellType[][]): Move[] {
  const moves: Move[] = [];
  const trolls = getPiecePositions(board, CellType.Troll);

  for (const troll of trolls) {
    // Regular moves (king-like movement - one square)
    for (const [dr, dc] of DIRECTIONS) {
      const nr = troll.row + dr;
      const nc = troll.col + dc;
      if (!isValidSquare(nr, nc)) continue;
      if (board[nr][nc] !== CellType.Empty) continue;

      // After moving, check which adjacent dwarfs can be captured
      const captures = getAdjacentDwarfs(board, { row: nr, col: nc }, troll);

      moves.push({
        from: troll,
        to: { row: nr, col: nc },
        type: 'move',
        captures, // Troll player chooses which to capture; we list all possible
      });
    }

    // Shove: line of adjacent trolls shoves endmost troll
    for (const [dr, dc] of DIRECTIONS) {
      const lineLength = countLineOfPieces(board, troll, -dr, -dc, CellType.Troll) + 1;
      if (lineLength < 2) continue; // Need at least 2 trolls for a shove

      for (let dist = 2; dist <= lineLength; dist++) {
        const nr = troll.row + dr * dist;
        const nc = troll.col + dc * dist;
        if (!isValidSquare(nr, nc)) break;
        if (board[nr][nc] !== CellType.Empty) break;

        // Check for captures after shove - must capture at least one dwarf
        const captures = getAdjacentDwarfs(board, { row: nr, col: nc }, troll);
        if (captures.length > 0) {
          moves.push({
            from: troll,
            to: { row: nr, col: nc },
            type: 'shove',
            captures,
          });
        }
      }
    }
  }

  return moves;
}

/**
 * Count consecutive pieces in a line extending from a position in a given direction.
 */
function countLineOfPieces(
  board: CellType[][],
  from: Position,
  dr: number,
  dc: number,
  pieceType: CellType
): number {
  let count = 0;
  let r = from.row + dr;
  let c = from.col + dc;
  while (isValidSquare(r, c) && board[r][c] === pieceType) {
    count++;
    r += dr;
    c += dc;
  }
  return count;
}

/**
 * Get adjacent dwarfs around a position (for troll captures).
 * Excludes the troll's original position.
 */
function getAdjacentDwarfs(board: CellType[][], pos: Position, excludeFrom: Position): Position[] {
  return getAdjacentPositions(pos).filter(
    adj =>
      board[adj.row][adj.col] === CellType.Dwarf &&
      !positionsEqual(adj, excludeFrom)
  );
}

/**
 * Apply a move to the game state, returning a new state.
 */
export function applyMove(state: GameState, move: Move): GameState {
  const newBoard = cloneBoard(state.board);

  // Move the piece
  const movingPiece = newBoard[move.from.row][move.from.col];
  newBoard[move.from.row][move.from.col] = CellType.Empty;
  newBoard[move.to.row][move.to.col] = movingPiece;

  // Apply captures
  let dwarfsCaptured = state.dwarfsCaptured;
  let trollsCaptured = state.trollsCaptured;

  for (const cap of move.captures) {
    if (newBoard[cap.row][cap.col] === CellType.Dwarf) {
      dwarfsCaptured++;
    } else if (newBoard[cap.row][cap.col] === CellType.Troll) {
      trollsCaptured++;
    }
    newBoard[cap.row][cap.col] = CellType.Empty;
  }

  const nextTurn = state.currentTurn === Side.Dwarfs ? Side.Trolls : Side.Dwarfs;

  const newState: GameState = {
    ...state,
    board: newBoard,
    currentTurn: nextTurn,
    moveHistory: [...state.moveHistory, move],
    dwarfsCaptured,
    trollsCaptured,
    passCount: 0,
  };

  // Check if game should end
  if (isGameOver(newState)) {
    newState.phase = GamePhase.Finished;
  }

  return newState;
}

/**
 * Pass a turn (when a player agrees no more captures can be made).
 */
export function passTurn(state: GameState): GameState {
  const newPassCount = state.passCount + 1;

  const newState: GameState = {
    ...state,
    currentTurn: state.currentTurn === Side.Dwarfs ? Side.Trolls : Side.Dwarfs,
    passCount: newPassCount,
  };

  if (newPassCount >= 2) {
    newState.phase = GamePhase.Finished;
  }

  return newState;
}

/**
 * Check if the game is over.
 */
export function isGameOver(state: GameState): boolean {
  if (state.passCount >= 2) return true;

  // Check if current player has any valid moves
  const moves = getValidMoves(state);
  if (moves.length === 0) return true;

  // Check if either side has been eliminated
  const pieces = countPieces(state.board);
  if (pieces.dwarfs === 0 || pieces.trolls === 0) return true;

  return false;
}

/**
 * Calculate the score for a finished game.
 */
export function calculateScore(board: CellType[][]): GameScore {
  const pieces = countPieces(board);
  const dwarfPoints = pieces.dwarfs * 1;
  const trollPoints = pieces.trolls * 4;

  return {
    dwarfsRemaining: pieces.dwarfs,
    trollsRemaining: pieces.trolls,
    dwarfPoints,
    trollPoints,
    difference: trollPoints - dwarfPoints,
  };
}

/**
 * Get valid moves for a specific piece.
 */
export function getValidMovesForPiece(state: GameState, pos: Position): Move[] {
  return getValidMoves(state).filter(
    m => m.from.row === pos.row && m.from.col === pos.col
  );
}

/**
 * Check if a move involves selecting which dwarfs to capture (troll move).
 * In this implementation, troll moves auto-capture all adjacent dwarfs.
 */
export function isMoveLegal(state: GameState, move: Move): boolean {
  const validMoves = getValidMoves(state);
  return validMoves.some(
    m =>
      positionsEqual(m.from, move.from) &&
      positionsEqual(m.to, move.to)
  );
}

/**
 * Find a matching valid move (to get proper captures list).
 */
export function findMatchingMove(state: GameState, from: Position, to: Position): Move | null {
  const validMoves = getValidMoves(state);
  return validMoves.find(
    m => positionsEqual(m.from, from) && positionsEqual(m.to, to)
  ) ?? null;
}

/**
 * Reconstruct board state from move history up to a given move index.
 */
export function reconstructBoardAtMove(
  initialBoard: CellType[][],
  moves: Move[],
  upToIndex: number
): { board: CellType[][]; currentTurn: Side } {
  let board = cloneBoard(initialBoard);
  let currentTurn = Side.Dwarfs;

  for (let i = 0; i <= upToIndex && i < moves.length; i++) {
    const move = moves[i];
    const piece = board[move.from.row][move.from.col];
    board[move.from.row][move.from.col] = CellType.Empty;
    board[move.to.row][move.to.col] = piece;

    for (const cap of move.captures) {
      board[cap.row][cap.col] = CellType.Empty;
    }

    currentTurn = currentTurn === Side.Dwarfs ? Side.Trolls : Side.Dwarfs;
  }

  return { board, currentTurn };
}

/**
 * Export a match's moves as a portable text format.
 */
export function exportMovesToText(moves: Move[]): string {
  const colLabels = 'abcdefghijklmno';
  return moves
    .map((m, i) => {
      const from = `${colLabels[m.from.col]}${BOARD_SIZE - m.from.row}`;
      const to = `${colLabels[m.to.col]}${BOARD_SIZE - m.to.row}`;
      const side = i % 2 === 0 ? 'D' : 'T';
      const cap = m.captures.length > 0 ? `x${m.captures.length}` : '';
      return `${Math.floor(i / 2) + 1}${side === 'T' ? '...' : '.'} ${from}-${to}${cap}`;
    })
    .join('\n');
}
