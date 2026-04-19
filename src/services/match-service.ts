// Match recording and lobby management service

import { type MatchRecord, MatchResult, type Lobby } from '../types/match';
import { type GameState, GameMode, Side } from '../types/game';
import { type User } from '../types/user';
import { saveToStorage, loadFromStorage, STORAGE_KEYS } from './storage';
import { calculateScore } from '../game/rules';
import { calculateNewRatings } from '../game/rating';

/**
 * Get all recorded matches.
 */
export function getMatches(): MatchRecord[] {
  return loadFromStorage<MatchRecord[]>(STORAGE_KEYS.MATCHES) ?? [];
}

/**
 * Get matches for a specific player.
 */
export function getPlayerMatches(playerId: string): MatchRecord[] {
  return getMatches().filter(
    m => m.dwarfPlayerId === playerId || m.trollPlayerId === playerId
  );
}

/**
 * Save a completed match.
 */
export function saveMatch(match: MatchRecord): void {
  const matches = getMatches();
  matches.push(match);
  saveToStorage(STORAGE_KEYS.MATCHES, matches);
}

/**
 * Get a match by ID.
 */
export function getMatchById(id: string): MatchRecord | null {
  return getMatches().find(m => m.id === id) ?? null;
}

/**
 * Create a match record from a finished game.
 */
export function createMatchRecord(
  state: GameState,
  dwarfPlayer: User | { id: string; displayName: string; rating: number },
  trollPlayer: User | { id: string; displayName: string; rating: number },
  startTime: string
): MatchRecord {
  const score = calculateScore(state.board);

  let result: MatchResult;
  if (score.dwarfPoints > score.trollPoints) {
    result = MatchResult.DwarfsWin;
  } else if (score.trollPoints > score.dwarfPoints) {
    result = MatchResult.TrollsWin;
  } else {
    result = MatchResult.Draw;
  }

  // Calculate rating changes (only for PvP games)
  let dwarfRatingAfter = dwarfPlayer.rating;
  let trollRatingAfter = trollPlayer.rating;

  if (state.mode === GameMode.VsPlayer) {
    const scoreA = result === MatchResult.DwarfsWin ? 1 : result === MatchResult.Draw ? 0.5 : 0;
    const [newDwarfRating, newTrollRating] = calculateNewRatings(
      dwarfPlayer.rating,
      trollPlayer.rating,
      scoreA,
      'matchesPlayed' in dwarfPlayer ? (dwarfPlayer as User).matchesPlayed : 0,
      'matchesPlayed' in trollPlayer ? (trollPlayer as User).matchesPlayed : 0
    );
    dwarfRatingAfter = newDwarfRating;
    trollRatingAfter = newTrollRating;
  }

  return {
    id: `match_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    mode: state.mode,
    dwarfPlayerId: dwarfPlayer.id,
    trollPlayerId: trollPlayer.id,
    dwarfPlayerName: dwarfPlayer.displayName,
    trollPlayerName: trollPlayer.displayName,
    moves: state.moveHistory,
    result,
    dwarfScore: score.dwarfPoints,
    trollScore: score.trollPoints,
    dwarfRatingBefore: dwarfPlayer.rating,
    trollRatingBefore: trollPlayer.rating,
    dwarfRatingAfter,
    trollRatingAfter,
    startedAt: startTime,
    finishedAt: new Date().toISOString(),
    round: state.round,
  };
}

// --- Lobby Management ---

/**
 * Get all active lobbies.
 */
export function getLobbies(): Lobby[] {
  return loadFromStorage<Lobby[]>(STORAGE_KEYS.LOBBIES) ?? [];
}

/**
 * Create a new lobby.
 */
export function createLobby(host: User, preferredSide: Side | 'any'): Lobby {
  const lobby: Lobby = {
    id: `lobby_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    hostId: host.id,
    hostName: host.displayName,
    hostRating: host.rating,
    preferredSide,
    createdAt: new Date().toISOString(),
    status: 'waiting',
  };

  const lobbies = getLobbies();
  lobbies.push(lobby);
  saveToStorage(STORAGE_KEYS.LOBBIES, lobbies);

  return lobby;
}

/**
 * Remove a lobby.
 */
export function removeLobby(lobbyId: string): void {
  const lobbies = getLobbies().filter(l => l.id !== lobbyId);
  saveToStorage(STORAGE_KEYS.LOBBIES, lobbies);
}

/**
 * Generate sample lobbies for demo purposes.
 */
export function generateSampleLobbies(): Lobby[] {
  const names = [
    'Commander Vimes', 'Granny Weatherwax', 'Rincewind', 'DEATH',
    'Nanny Ogg', 'Lord Vetinari', 'Carrot Ironfoundersson', 'Tiffany Aching',
  ];
  const lobbies: Lobby[] = names.slice(0, 4 + Math.floor(Math.random() * 4)).map((name, i) => ({
    id: `lobby_sample_${i}`,
    hostId: `npc_${i}`,
    hostName: name,
    hostRating: 1000 + Math.floor(Math.random() * 800),
    preferredSide: ([Side.Dwarfs, Side.Trolls, 'any'] as const)[Math.floor(Math.random() * 3)],
    createdAt: new Date(Date.now() - Math.floor(Math.random() * 300000)).toISOString(),
    status: 'waiting' as const,
  }));

  saveToStorage(STORAGE_KEYS.LOBBIES, lobbies);
  return lobbies;
}

/**
 * Export match in a portable text format.
 */
export function exportMatch(match: MatchRecord): string {
  const colLabels = 'abcdefghijklmno';
  const header = [
    `[Game "Thud"]`,
    `[Date "${match.startedAt.split('T')[0]}"]`,
    `[Dwarfs "${match.dwarfPlayerName}"]`,
    `[Trolls "${match.trollPlayerName}"]`,
    `[DwarfRating "${match.dwarfRatingBefore}"]`,
    `[TrollRating "${match.trollRatingBefore}"]`,
    `[Result "${match.result}"]`,
    `[DwarfScore "${match.dwarfScore}"]`,
    `[TrollScore "${match.trollScore}"]`,
    '',
  ].join('\n');

  const moves = match.moves
    .map((m, i) => {
      const from = `${colLabels[m.from.col]}${15 - m.from.row}`;
      const to = `${colLabels[m.to.col]}${15 - m.to.row}`;
      const side = i % 2 === 0 ? 'D' : 'T';
      const cap = m.captures.length > 0 ? `x${m.captures.length}` : '';
      const moveNum = Math.floor(i / 2) + 1;
      return `${moveNum}${side === 'T' ? '...' : '.'} ${from}-${to}${cap}`;
    })
    .join('\n');

  return header + moves;
}
