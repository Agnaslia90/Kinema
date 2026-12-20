// 90s look (Memphis shapes, thick outlines, flat offset shadows),
// toned down for long sessions: off-white background, muted shadows.
export const colors = {
  bg: '#F4EFE6',
  ink: '#120E2A',
  text: '#1E1A3A',
  textMuted: '#5C5674',
  card: '#FFFDF8',
  cardSoft: '#ECE6DA',
  inkMuted: '#4A4A55',
  pink: '#E0196F',
  cyan: '#3EE6E0',
  lilac: '#A78BF0',
  yellow: '#FFD23F',
  orange: '#F29E4C',
  lime: '#8BE36B',
  /** Light text on pink and other dark fills. */
  onAccent: '#FFFDF8',
  /** Offset shadow behind cards and buttons. */
  shadow: '#DDD5C4',
} as const;

/** Avatar colours, each with a text colour that reads well on it. */
export const avatarColors: { bg: string; text: string }[] = [
  { bg: colors.cyan, text: colors.ink },
  { bg: colors.yellow, text: colors.ink },
  { bg: colors.pink, text: colors.onAccent },
  { bg: colors.lilac, text: colors.ink },
  { bg: colors.orange, text: colors.ink },
  { bg: colors.lime, text: colors.ink },
];

export function avatarTextColor(bg: string): string {
  return avatarColors.find((c) => c.bg === bg)?.text ?? colors.ink;
}

export const fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  body: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
} as const;

export const border = 2.5;
export const radius = { sm: 10, md: 14, lg: 22, pill: 999 } as const;
