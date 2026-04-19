// Elo Rating System for Thud
// Similar to chess Elo with K-factor adjustments

/**
 * Calculate expected score (probability of winning).
 */
function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

/**
 * Get K-factor based on player's match count and rating.
 * New players have higher K-factor for faster adjustment.
 */
function getKFactor(matchesPlayed: number, rating: number): number {
  if (matchesPlayed < 30) return 40;   // New player
  if (rating < 2400) return 20;        // Standard player
  return 10;                           // Expert player
}

/**
 * Calculate new ratings after a match.
 * @param ratingA - Player A's rating
 * @param ratingB - Player B's rating
 * @param scoreA - Player A's actual score (1 for win, 0.5 for draw, 0 for loss)
 * @param matchesA - Player A's total matches played
 * @param matchesB - Player B's total matches played
 * @returns [newRatingA, newRatingB]
 */
export function calculateNewRatings(
  ratingA: number,
  ratingB: number,
  scoreA: number,
  matchesA: number,
  matchesB: number
): [number, number] {
  const expectedA = expectedScore(ratingA, ratingB);
  const expectedB = 1 - expectedA;
  const scoreB = 1 - scoreA;

  const kA = getKFactor(matchesA, ratingA);
  const kB = getKFactor(matchesB, ratingB);

  const newRatingA = Math.round(ratingA + kA * (scoreA - expectedA));
  const newRatingB = Math.round(ratingB + kB * (scoreB - expectedB));

  return [
    Math.max(100, newRatingA), // Floor at 100
    Math.max(100, newRatingB),
  ];
}

/**
 * Get rating tier name based on Elo rating.
 */
export function getRatingTier(rating: number): string {
  if (rating >= 2400) return 'Grandmaster';
  if (rating >= 2200) return 'Master';
  if (rating >= 2000) return 'Expert';
  if (rating >= 1800) return 'Class A';
  if (rating >= 1600) return 'Class B';
  if (rating >= 1400) return 'Class C';
  if (rating >= 1200) return 'Class D';
  if (rating >= 1000) return 'Class E';
  return 'Novice';
}

/**
 * Get a color associated with a rating tier.
 */
export function getRatingColor(rating: number): string {
  if (rating >= 2400) return '#FFD700';  // Gold
  if (rating >= 2200) return '#C0C0C0';  // Silver
  if (rating >= 2000) return '#CD7F32';  // Bronze
  if (rating >= 1800) return '#9B59B6';  // Purple
  if (rating >= 1600) return '#3498DB';  // Blue
  if (rating >= 1400) return '#2ECC71';  // Green
  if (rating >= 1200) return '#F39C12';  // Orange
  return '#95A5A6';                       // Gray
}
