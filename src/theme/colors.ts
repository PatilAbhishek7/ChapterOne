export const Colors = {
  // Primary backgrounds
  background: '#1A1412',
  surface: '#241E1A',
  surfaceLight: '#2E2622',
  surfaceElevated: '#382F2A',

  // Accent colors
  amber: '#F5A623',
  amberLight: '#FFCC66',
  amberDark: '#C4841D',
  amberMuted: 'rgba(245, 166, 35, 0.15)',
  amberSubtle: 'rgba(245, 166, 35, 0.08)',

  // Gold palette
  gold: '#D4A843',
  goldLight: '#E8C668',
  goldDark: '#A68332',

  // Text
  textPrimary: '#F5F0EB',
  textSecondary: '#B8AFA8',
  textTertiary: '#8A8078',
  textMuted: '#6B6058',

  // Status
  success: '#4CAF50',
  successMuted: 'rgba(76, 175, 80, 0.15)',
  error: '#E57373',
  errorMuted: 'rgba(229, 115, 115, 0.15)',
  warning: '#FFB74D',
  info: '#64B5F6',

  // Borders & Dividers
  border: 'rgba(245, 166, 35, 0.12)',
  borderLight: 'rgba(255, 255, 255, 0.06)',
  divider: 'rgba(255, 255, 255, 0.04)',

  // Shadows
  shadow: 'rgba(0, 0, 0, 0.4)',
  shadowLight: 'rgba(0, 0, 0, 0.2)',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',

  // Misc
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Progress states
  progressBackground: 'rgba(245, 166, 35, 0.1)',
  progressTrack: 'rgba(255, 255, 255, 0.08)',
};

export type ColorKey = keyof typeof Colors;
