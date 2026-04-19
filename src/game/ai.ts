// AI Opponent for Thud
// Uses minimax with alpha-beta pruning for computer moves.
// Evaluation considers material balance, piece positioning, and mobility.

import {
  CellType,
  Side,
  type GameState,
  type Move,
} from '../types/game';
import { countPieces, getPiecePositions, getAdjacentPositions, CENTER } from './board';
import { getValidMoves, applyMove } from './rules';

const DEPTH_MAP = { easy: 1, medium: 2, hard: 3 } as const;

/**
 * Get the AI's move for the current game state.
 */
export function getAIMove(state: GameState): Move | null {
  const moves = getValidMoves(state);
  if (moves.length === 0) return null;

  const depth = DEPTH_MAP[state.aiDifficulty];

  // For easy mode, add some randomness
  if (state.aiDifficulty === 'easy' && Math.random() < 0.3) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  let bestMove = moves[0];
  let bestScore = -Infinity;
  const isMaximizing = state.currentTurn === Side.Trolls;

  for (const move of moves) {
    const newState = applyMove(state, move);
    const score = minimax(newState, depth - 1, -Infinity, Infinity, !isMaximizing);
    const adjustedScore = isMaximizing ? score : -score;

    if (adjustedScore > bestScore) {
      bestScore = adjustedScore;
      bestMove = move;
    }
  }

  return bestMove;
}

/**
 * Minimax with alpha-beta pruning.
 * Positive scores favor trolls, negative favor dwarfs.
 */
function minimax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean
): number {
  if (depth === 0 || state.phase !== 'in_progress') {
    return evaluate(state);
  }

  const moves = getValidMoves(state);
  if (moves.length === 0) return evaluate(state);

  if (maximizing) {
    let maxEval = -Infinity;
    for (const move of moves.slice(0, 15)) { // Limit branching for performance
      const newState = applyMove(state, move);
      const evalScore = minimax(newState, depth - 1, alpha, beta, false);
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves.slice(0, 15)) {
      const newState = applyMove(state, move);
      const evalScore = minimax(newState, depth - 1, alpha, beta, true);
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

/**
 * Evaluate the board position. Positive = favors trolls, Negative = favors dwarfs.
 */
function evaluate(state: GameState): number {
  const pieces = countPieces(state.board);

  // Material score: trolls are worth 4 points each, dwarfs 1
  const materialScore = pieces.trolls * 4 - pieces.dwarfs;

  // Positional score
  const positionalScore = evaluatePositional(state.board, pieces);

  // Mobility score
  const mobilityScore = evaluateMobility(state);

  return materialScore * 10 + positionalScore + mobilityScore * 0.5;
}

/**
 * Evaluate positional advantages.
 */
function evaluatePositional(board: CellType[][], _pieces: { dwarfs: number; trolls: number }): number {
  let score = 0;

  // For trolls: being spread out is good, being near center is good
  const trolls = getPiecePositions(board, CellType.Troll);
  for (const troll of trolls) {
    // Proximity to center (trolls want to control the board)
    const distFromCenter = Math.abs(troll.row - CENTER) + Math.abs(troll.col - CENTER);
    score += (14 - distFromCenter) * 0.5;

    // Count adjacent dwarfs (potential captures)
    const adjDwarfs = getAdjacentPositions(troll).filter(
      p => board[p.row][p.col] === CellType.Dwarf
    ).length;
    score += adjDwarfs * 2;
  }

  // For dwarfs: clustering together is good (for hurling)
  const dwarfs = getPiecePositions(board, CellType.Dwarf);
  for (const dwarf of dwarfs) {
    const adjDwarfs = getAdjacentPositions(dwarf).filter(
      p => board[p.row][p.col] === CellType.Dwarf
    ).length;
    score -= adjDwarfs * 0.3; // Clustering helps dwarfs (negative = dwarf advantage)
  }

  return score;
}

/**
 * Evaluate mobility (number of available moves).
 */
function evaluateMobility(state: GameState): number {
  // Approximate: count moves for current side only
  const moves = getValidMoves(state);
  const factor = state.currentTurn === Side.Trolls ? 1 : -1;
  return moves.length * factor * 0.1;
}
