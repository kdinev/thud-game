import { type Move, type Side, type GameMode } from './game';

export interface MatchRecord {
  id: string;
  mode: GameMode;
  dwarfPlayerId: string;
  trollPlayerId: string;
  dwarfPlayerName: string;
  trollPlayerName: string;
  moves: Move[];
  result: MatchResult;
  dwarfScore: number;
  trollScore: number;
  dwarfRatingBefore: number;
  trollRatingBefore: number;
  dwarfRatingAfter: number;
  trollRatingAfter: number;
  startedAt: string;
  finishedAt: string;
  round: number;
}

export enum MatchResult {
  DwarfsWin = 'dwarfs_win',
  TrollsWin = 'trolls_win',
  Draw = 'draw',
  Ongoing = 'ongoing',
}

export interface Lobby {
  id: string;
  hostId: string;
  hostName: string;
  hostRating: number;
  preferredSide: Side | 'any';
  createdAt: string;
  status: 'waiting' | 'in_game' | 'finished';
}

export interface ReplayState {
  matchId: string;
  currentMoveIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
}
