export const colors = {
  bg: '#0B0B12',
  surface: '#16161F',
  surfaceAlt: '#1F1F2C',
  border: '#272736',
  text: '#F4F4F8',
  textDim: '#9A9AAE',
  textFaint: '#5E5E70',
  accent: '#7C5CFF',
  accentSoft: 'rgba(124, 92, 255, 0.16)',
  success: '#3DD68C',
  successSoft: 'rgba(61, 214, 140, 0.14)',
  fire: '#FF7A45',
  fireSoft: 'rgba(255, 122, 69, 0.14)',
  danger: '#FF5C72',
};

export const spacing = (n: number) => n * 4;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  full: 999,
};

export const font = {
  title: { fontSize: 28, fontWeight: '700' as const, color: colors.text },
  heading: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 15, color: colors.text, lineHeight: 22 },
  dim: { fontSize: 14, color: colors.textDim, lineHeight: 20 },
  small: { fontSize: 12, color: colors.textDim },
};
