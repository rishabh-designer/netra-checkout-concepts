/** A score band: scores at or above `min` read as `label`. */
export interface ScoreBand {
  min: number;
  label: string;
}

/**
 * The label for a score ("82.4" → "Excellent"). A provisional score keeps its "*"
 * ("80*" → "Excellent*"); non-numbers like "N/A" are returned as is.
 */
export function scoreWord(score: string, bands: ScoreBand[]): string {
  const provisional = score.endsWith("*");
  const value = parseFloat(provisional ? score.slice(0, -1) : score);
  if (Number.isNaN(value)) return score;
  const band = [...bands].sort((a, b) => b.min - a.min).find((b) => value >= b.min);
  const word = band?.label ?? score;
  return provisional ? `${word}*` : word;
}
