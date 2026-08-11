export type ThemeMode = 'dark' | 'light' | 'system';

export interface ColorTokens {
  bg: string;
  bgSecondary: string;
  card: string;
  cardElevated: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  accent: string;
  accentSoft: string;
  accentContrast: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  success: string;
  userBubble: string;
  overlay: string;
  skeleton: string;
}

export const darkColors: ColorTokens = {
  bg: '#0B0D0F',
  bgSecondary: '#111418',
  card: '#15191D',
  cardElevated: '#1A1F24',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',
  text: '#FFFFFF',
  textSecondary: '#8B949E',
  textTertiary: '#5C646D',
  accent: '#00E676',
  accentSoft: 'rgba(0,230,118,0.12)',
  accentContrast: '#04130A',
  danger: '#FF5C5C',
  dangerSoft: 'rgba(255,92,92,0.12)',
  warning: '#FFB454',
  success: '#00E676',
  userBubble: '#1D2329',
  overlay: 'rgba(0,0,0,0.55)',
  skeleton: '#1A1F24',
};

export const lightColors: ColorTokens = {
  bg: '#F7F8F9',
  bgSecondary: '#FFFFFF',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  border: 'rgba(9,12,14,0.09)',
  borderStrong: 'rgba(9,12,14,0.18)',
  text: '#0B0D0F',
  textSecondary: '#5C646D',
  textTertiary: '#8B949E',
  accent: '#00A854',
  accentSoft: 'rgba(0,168,84,0.10)',
  accentContrast: '#FFFFFF',
  danger: '#D93636',
  dangerSoft: 'rgba(217,54,54,0.10)',
  warning: '#B97A15',
  success: '#00A854',
  userBubble: '#E9ECEF',
  overlay: 'rgba(15,18,20,0.35)',
  skeleton: '#E9ECEF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const typography = {
  caption: 12,
  footnote: 13,
  body: 15,
  callout: 16,
  title: 18,
  headline: 22,
  large: 28,
} as const;

export const MIN_TOUCH_TARGET = 44;

export interface Theme {
  scheme: 'dark' | 'light';
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export const darkTheme: Theme = {
  scheme: 'dark',
  colors: darkColors,
  spacing,
  radius,
  typography,
};

export const lightTheme: Theme = {
  scheme: 'light',
  colors: lightColors,
  spacing,
  radius,
  typography,
};
