import type { CSSProperties } from 'react';

// ─── Palettes ──────────────────────────────────────────────────────────────────

const DARK = {
  bg:        'linear-gradient(135deg,#030014 0%,#0d0a2e 40%,#070014 100%)',
  card:      'rgba(13,5,45,0.85)',
  cardB:     'rgba(138,43,226,0.25)',
  glass:     'rgba(255,255,255,0.05)',
  glassB:    'rgba(255,255,255,0.1)',
  nav:       'rgba(13,5,45,0.95)',
  navBorder: 'rgba(138,43,226,0.3)',
  shadow:    'rgba(0,0,0,0.4)',
  primary:   '#00d4ff',
  purple:    '#a855f7',
  gold:      '#ffd700',
  green:     '#22c55e',
  red:       '#ef4444',
  orange:    '#f97316',
  text:      '#e0e7ff',
  muted:     '#6b7280',
  dark:      '#030014',
};

const LIGHT = {
  bg:        'linear-gradient(135deg,#f0f4ff 0%,#faf5ff 40%,#f0f4ff 100%)',
  card:      'rgba(255,255,255,0.92)',
  cardB:     'rgba(99,102,241,0.22)',
  glass:     'rgba(0,0,0,0.04)',
  glassB:    'rgba(0,0,0,0.1)',
  nav:       'rgba(255,255,255,0.96)',
  navBorder: 'rgba(99,102,241,0.18)',
  shadow:    'rgba(0,0,0,0.09)',
  primary:   '#0284c7',
  purple:    '#7c3aed',
  gold:      '#b45309',
  green:     '#15803d',
  red:       '#b91c1c',
  orange:    '#c2410c',
  text:      '#0f172a',
  muted:     '#64748b',
  dark:      '#f8faff',
};

// ─── Mutable singleton ─────────────────────────────────────────────────────────
// Initialise from localStorage so the first render already has the right colors.
const _saved = typeof localStorage !== 'undefined' ? localStorage.getItem('cq_theme') : null;
export const C: typeof DARK = Object.assign({}, _saved === 'light' ? LIGHT : DARK);

export function applyTheme(light: boolean): void {
  Object.assign(C, light ? LIGHT : DARK);
}

// ─── Style builders ────────────────────────────────────────────────────────────

export function sCard(borderColor?: string): CSSProperties {
  return {
    background:     C.card,
    border:         `1px solid ${borderColor ?? C.cardB}`,
    borderRadius:   16,
    padding:        20,
    backdropFilter: 'blur(20px)',
    boxShadow:      borderColor
      ? `0 0 30px ${borderColor}20`
      : `0 4px 24px ${C.shadow}`,
  };
}

// Converted to functions so they always read the current C value on each call.
export function sInput(): CSSProperties {
  return {
    width:        '100%',
    background:   C.glass,
    border:       `1px solid ${C.cardB}`,
    borderRadius: 10,
    padding:      '11px 14px',
    color:        C.text,
    fontSize:     14,
    outline:      'none',
    boxSizing:    'border-box',
  };
}

export function sTextarea(): CSSProperties {
  return {
    ...sInput(),
    minHeight:  140,
    resize:     'vertical' as const,
    fontFamily: "'Courier New', monospace",
    fontSize:   13,
  };
}

export function sBtn(bg: string, color = 'white'): CSSProperties {
  return {
    background:   bg,
    color,
    border:       'none',
    padding:      '11px 22px',
    borderRadius: 10,
    cursor:       'pointer',
    fontWeight:   700,
    fontSize:     14,
    transition:   'all 0.2s',
    whiteSpace:   'nowrap',
  };
}

export function sBtnSm(bg: string): CSSProperties {
  return { ...sBtn(bg), padding: '7px 14px', fontSize: 12 };
}
