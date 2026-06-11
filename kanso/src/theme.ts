import { Platform } from 'react-native';

export const colors = {
  bg: '#F7F5F1',
  surface: '#FFFFFF',
  surfaceAlt: '#EFECE5',
  border: '#E6E2D9',
  text: '#1D1C1A',
  textDim: '#6E6A61',
  textFaint: '#ABA69B',
  accent: '#2D5A4A',
  accentSoft: '#E3EBE7',
  gold: '#B98E2F',
  goldSoft: '#F5EDDA',
  fire: '#C75B26',
  fireSoft: '#F8E8DF',
  success: '#22774E',
  successSoft: '#E2F0E8',
  danger: '#B5474F',
  dangerSoft: '#F7E6E7',
};

export const spacing = (n: number) => n * 4;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  full: 999,
};

export const serif = Platform.select({ ios: 'Georgia', android: 'serif' });

export const font = {
  display: {
    fontSize: 30,
    fontFamily: serif,
    fontWeight: '600' as const,
    color: colors.text,
    lineHeight: 38,
  },
  title: { fontSize: 24, fontFamily: serif, fontWeight: '600' as const, color: colors.text, lineHeight: 32 },
  heading: { fontSize: 18, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 15, color: colors.text, lineHeight: 22 },
  dim: { fontSize: 14, color: colors.textDim, lineHeight: 21 },
  small: { fontSize: 12, color: colors.textDim },
  label: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 1.2,
    color: colors.textDim,
    textTransform: 'uppercase' as const,
  },
};

export const shadow = {
  shadowColor: '#2A2520',
  shadowOpacity: 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};
