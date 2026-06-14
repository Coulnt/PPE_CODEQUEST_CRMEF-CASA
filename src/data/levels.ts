import type { Level, Trophy } from '../types';

export const LEVELS: Level[] = [
  { min: 0,    max: 99,       level: 1, name: 'Apprenti',     icon: '🌱', color: '#94a3b8' },
  { min: 100,  max: 249,      level: 2, name: 'Initié',       icon: '⚡', color: '#60a5fa' },
  { min: 250,  max: 499,      level: 3, name: 'Développeur',  icon: '💻', color: '#a855f7' },
  { min: 500,  max: 999,      level: 4, name: 'Expert',       icon: '🔥', color: '#f59e0b' },
  { min: 1000, max: Infinity, level: 5, name: 'Maître Code',  icon: '👑', color: '#ffd700' },
];

export const TROPHIES_DEF: Trophy[] = [
  { id: 'first_phase', icon: '🏆', name: 'Première Victoire', desc: 'Terminer la Phase 1' },
  { id: 'streak_3',   icon: '🔥', name: 'Flamme x3',          desc: '3 jours consécutifs' },
  { id: 'streak_7',   icon: '🔥', name: 'Inferno',            desc: '7 jours consécutifs' },
  { id: 'xp_100',     icon: '⚡', name: 'Boost Initial',      desc: 'Atteindre 100 XP' },
  { id: 'xp_500',     icon: '💎', name: 'Champion',           desc: 'Atteindre 500 XP' },
  { id: 'all_phases', icon: '👑', name: 'Maître Absolu',      desc: 'Toutes les phases terminées' },
  { id: 'battle_win', icon: '⚔️', name: 'Gladiateur',         desc: 'Gagner un duel' },
];
