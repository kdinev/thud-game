// Thud Game Types
// Based on Terry Pratchett's Discworld board game "Thud"
// (Dwarfish name: "Hnaflbaflwhiflsnifltafl")

export const BOARD_SIZE = 15;
export const CENTER = 7;

export enum CellType {
  Invalid = 'invalid',
  Empty = 'empty',
  Thudstone = 'thudstone',
  Dwarf = 'dwarf',
  Troll = 'troll',
}

export enum Side {
  Dwarfs = 'dwarfs',
  Trolls = 'trolls',
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  type: 'move' | 'hurl' | 'shove';
  captures: Position[];
}

export enum GamePhase {
  NotStarted = 'not_started',
  InProgress = 'in_progress',
  Finished = 'finished',
}

export enum GameMode {
  VsComputer = 'vs_computer',
  VsPlayer = 'vs_player',
  Replay = 'replay',
}

export interface GameState {
  board: CellType[][];
  currentTurn: Side;
  phase: GamePhase;
  mode: GameMode;
  moveHistory: Move[];
  dwarfsCaptured: number;
  trollsCaptured: number;
  round: number; // 1 or 2 (players swap sides after round 1)
  round1Score: { dwarfs: number; trolls: number } | null;
  passCount: number; // consecutive passes - 2 means game over
  playerSide: Side;
  aiDifficulty: 'easy' | 'medium' | 'hard';
}

export interface GameScore {
  dwarfsRemaining: number;
  trollsRemaining: number;
  dwarfPoints: number; // dwarfsRemaining * 1
  trollPoints: number; // trollsRemaining * 4
  difference: number;  // trollPoints - dwarfPoints (positive = trolls advantage)
}
