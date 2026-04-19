export enum AuthProvider {
  Google = 'google',
  Facebook = 'facebook',
  Microsoft = 'microsoft',
  Guest = 'guest',
}

export interface User {
  id: string;
  displayName: string;
  email: string;
  avatar: string;
  provider: AuthProvider;
  createdAt: string;
  rating: number;
  matchesPlayed: number;
  matchesWon: number;
  matchesLost: number;
  matchesDrawn: number;
  peakRating: number;
}

export const DEFAULT_RATING = 1200;
