/**
 * ZTM Studios design tokens, ported from the approved prototype's `:root`.
 * Every colour in the app comes from here, so a brand change is a one-line swap.
 */
import { Platform } from 'react-native';

export const colors = {
  bg: '#FFFFFF',
  ink: '#0B0B0C', // near-black text and main buttons
  ink2: '#5E6167', // secondary text
  ink3: '#8C9097', // tertiary text, inactive tabs, chevrons
  line: '#ECECEE', // hairlines between rows
  fill: '#F4F4F5', // chips, fields, cards
  fill2: '#E7E7EA', // empty progress, disabled buttons
  go: '#0A8754', // the one accent: progress, send, approve
  goBg: '#E6F4EC',
  lime: '#D3F84A', // NEW tags and buttons inside black cards only
  warn: '#A85800',
  warnBg: '#FFF1DC',
  bad: '#D92D20',
  disabledText: '#A2A5AB',
  dashed: '#C9C9CE',
  radio: '#C9C9CE',
  dropBorder: '#CFCFD4',
  // dark player screens
  dark: '#0B0B0C',
  darkRaised: '#222226',
  darkPlayer: '#17171A',
  darkSub: '#A9ACB3',
  darkCardSub: '#B9BCC2',
  white: '#FFFFFF',
  scrim: 'rgba(0,0,0,0.42)',
} as const;

/** The phone's own system font (San Francisco on iPhone, Roboto on Android). */
export const font = {
  family: Platform.select({ web: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif', default: undefined }),
} as const;

export const radius = {
  field: 12,
  button: 14,
  card: 16,
  cardLg: 18,
  sheet: 24,
  pill: 999,
} as const;

export const space = {
  page: 20, // side padding on every screen
  gap: 20, // gap between blocks in a screen body
  sec: 12, // gap inside a section
} as const;

export const type = {
  h1: { fontSize: 28, lineHeight: 32, fontWeight: '800', letterSpacing: -0.7 },
  h2: { fontSize: 20, lineHeight: 24, fontWeight: '700', letterSpacing: -0.3 },
  caps: { fontSize: 16, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.16 },
  body: { fontSize: 16, lineHeight: 22 },
  sub: { fontSize: 16, lineHeight: 22, color: colors.ink2 },
  small: { fontSize: 13, lineHeight: 17.5, color: colors.ink2 },
  label: { fontSize: 14, fontWeight: '600' },
} as const;

export const shadow = {
  card: Platform.select({
    web: { boxShadow: '0 6px 24px rgba(0,0,0,0.07)' },
    default: { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  }),
  push: Platform.select({
    web: { boxShadow: '0 10px 36px rgba(0,0,0,0.2)' },
    default: { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  }),
} as const;

export const theme = { colors, font, radius, space, type, shadow };
export default theme;
