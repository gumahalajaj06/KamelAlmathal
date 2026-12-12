import { Proverb, ProverbCategory } from '../../types/game';

export type ProverbRow = [
  fullText: string,
  promptText: string,
  answer: string,
  wrongOptions: [string, string, string],
  difficulty: 1 | 2 | 3 | 4 | 5,
  category: ProverbCategory,
  meaning: string,
  source: string,
  region: string,
];

export function buildWorldProverbs(
  startId: number,
  worldId: number,
  rows: ProverbRow[],
): Proverb[] {
  return rows.map((row, idx) => ({
    id: startId + idx,
    fullText: row[0],
    promptText: row[1],
    answer: row[2],
    wrongOptions: row[3],
    difficulty: row[4],
    category: row[5],
    meaning: row[6],
    source: row[7],
    region: row[8],
    worldId,
  }));
}
