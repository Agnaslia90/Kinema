// 90s look (Memphis shapes, thick outlines, flat offset shadows),
// toned down for long sessions: softer whites and muted shadows.
export const colors = {
  bg: '#17133A',
  ink: '#120E2A',
  text: '#E7E3F5',
  textMuted: '#A49DC9',
  card: '#E9E5F4',
  cardSoft: '#D9D2EE',
  inkMuted: '#4A4A55',
  pink: '#E0196F',
  cyan: '#3EE6E0',
  lilac: '#A78BF0',
  yellow: '#FFD23F',
  orange: '#F29E4C',
  lime: '#8BE36B',
  /** Offset shadow behind cards and buttons. */
  shadow: '#2B5F6B',
} as const;

/** Avatar colours, each with a text colour that reads well on it. */
export const avatarColors: { bg: string; text: string }[] = [
  { bg: colors.cyan, text: colors.ink },
  { bg: colors.yellow, text: colors.ink },
  { bg: colors.pink, text: colors.text },
  { bg: colors.lilac, text: colors.ink },
  { bg: colors.orange, text: colors.ink },
  { bg: colors.lime, text: colors.ink },
];

export function avatarTextColor(bg: string): string {
  return avatarColors.find((c) => c.bg === bg)?.text ?? colors.ink;
}

export const fonts = {
  display: 'PermanentMarker_400Regular',
  body: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
} as const;

export const border = 2.5;
export const radius = { sm: 10, md: 14, lg: 22, pill: 999 } as const;
