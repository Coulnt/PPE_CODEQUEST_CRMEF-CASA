import type { Level, StudentProgress } from '../types';
import { LEVELS } from '../data/levels';

export function getLevel(xp: number): Level {
  return LEVELS.find(l => xp >= l.min && xp <= l.max) ?? LEVELS[0];
}

export function getLevelProgress(xp: number): { pct: number; curr: number; total: number } {
  const lv = getLevel(xp);
  if (lv.max === Infinity) return { pct: 100, curr: xp - lv.min, total: 1 };
  const total = lv.max - lv.min + 1;
  const curr  = xp - lv.min;
  return { pct: Math.round((curr / total) * 100), curr, total };
}

export function checkNewTrophies(progress: StudentProgress): string[] {
  const earned = progress.trophies ?? [];
  const newOnes: string[] = [];
  const xp     = progress.xp ?? 0;
  const streak = progress.streak ?? 0;

  if (xp >= 100  && !earned.includes('xp_100'))     newOnes.push('xp_100');
  if (xp >= 500  && !earned.includes('xp_500'))     newOnes.push('xp_500');
  if (streak >= 3 && !earned.includes('streak_3'))  newOnes.push('streak_3');
  if (streak >= 7 && !earned.includes('streak_7'))  newOnes.push('streak_7');

  const phaseDone = Object.keys(progress.phases ?? {}).filter(k => progress.phases[k].completed);
  if (phaseDone.includes('1')    && !earned.includes('first_phase')) newOnes.push('first_phase');
  if (phaseDone.length >= 7      && !earned.includes('all_phases'))  newOnes.push('all_phases');

  return newOnes;
}
