export const colors = {
  background: '#F5F5FA',
  surface: '#FFFFFF',
  primary: '#2563EB',
  primarySoft: '#E0ECFF',
  accent: '#22C55E',
  accentSoft: '#DCFCE7',
  danger: '#EF4444',
  dangerSoft: '#FEE2E2',
  text: '#111827',
  textSecondary: '#4B5563',
  border: '#E5E7EB',
  muted: '#9CA3AF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
};

export const typography = {
  title: {
    fontSize: 22,
    fontWeight: '700' as const,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500' as const,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
  },
  small: {
    fontSize: 12,
    fontWeight: '400' as const,
  },
};

export const shadow = {
  card: {
    shadowColor: '#0F172A14',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 4,
  },
};
