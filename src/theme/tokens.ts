export const COLORS = {
  background: '#080B11',
  backgroundDeep: '#05070B',
  glass: 'rgba(12, 17, 27, 0.72)',
  glassSoft: 'rgba(12, 17, 27, 0.54)',
  glassStrong: 'rgba(255, 255, 255, 0.14)',
  border: 'rgba(255, 255, 255, 0.10)',
  borderSubtle: 'rgba(255, 255, 255, 0.07)',
  borderFocus: '#38BDF8',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  accentCyan: '#38BDF8',
  accentEmerald: '#34D399',
  accentAmber: '#FBBF24',
  accentCrimson: '#FB7185',
  accentViolet: '#A78BFA',
} as const;

export const DAY_GRADIENTS = {
  morning: ['#101A2C', '#0A0F1A', '#06080D'],
  afternoon: ['#0D1624', '#090E18', '#05070C'],
  evening: ['#161326', '#0B0F1A', '#06080D'],
  night: ['#0A0F1C', '#070A12', '#04060A'],
} as const;

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  screenX: 24,
  screenY: 14,
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export const DOCK = {
  height: 78,
  drawerBtnSize: 78,
} as const;
