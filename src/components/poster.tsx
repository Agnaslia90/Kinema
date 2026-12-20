import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon } from 'react-native-svg';

import type { Card, Genre } from '@/data/classics';
import { posterPaths } from '@/data/posters';
import { useT } from '@/i18n';
import type { Lang } from '@/i18n/strings';
import { colors, fonts } from '@/theme';

type Look = { bg: string; accent: string; icon: string; foot?: string };

const LOOKS: Record<Genre, Look> = {
  comedy: { bg: colors.yellow, accent: colors.pink, icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01' },
  drama: { bg: colors.lilac, accent: colors.pink, icon: 'M12 3s-6 7-6 11a6 6 0 0012 0c0-4-6-11-6-11z' },
  romance: { bg: colors.pink, accent: colors.yellow, icon: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z' },
  horror: { bg: colors.ink, accent: colors.lime, foot: colors.pink, icon: 'M6 20v-9a6 6 0 0112 0v9l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5zM10 11h.01M14 11h.01' },
  thriller: { bg: colors.onBandMuted, accent: colors.cyan, icon: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20.5 20.5l-4.5-4.5' },
  action: { bg: colors.orange, accent: colors.yellow, icon: 'M13 2L4 14h7l-1 8 9-12h-7z' },
  adventure: { bg: colors.lime, accent: colors.yellow, icon: 'M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5z' },
  scifi: { bg: colors.cyan, accent: colors.lilac, icon: 'M12 2.5c3 2.5 4.5 6 4.5 9.5L14 16h-4l-2.5-4c0-3.5 1.5-7 4.5-9.5zM10 16l-1.5 4M14 16l1.5 4M12 9.5h.01' },
  fantasy: { bg: colors.lilac, accent: colors.yellow, icon: 'M4 20L13.5 10.5M15 3l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z' },
  animation: { bg: colors.yellow, accent: colors.cyan, icon: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6l-5.4 2.9 1.2-6-4.5-4.2 6.1-.7z' },
  musical: { bg: colors.cyan, accent: colors.pink, icon: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z' },
};

/** Stable small number from a card id, so each film keeps its pattern. */
function hash(id: string): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

// Patterns are drawn on a 60x90 canvas (a 2:3 poster).
function Pattern({ kind, color }: { kind: number; color: string }) {
  if (kind === 0) {
    const rays = 14;
    return (
      <>
        {Array.from({ length: rays }, (_, i) => {
          if (i % 2) return null;
          const a = (Math.PI * i) / rays;
          const b = (Math.PI * (i + 1)) / rays;
          const r = 140;
          const p = (t: number) => `${30 - Math.cos(t) * r},${70 - Math.sin(t) * r}`;
          return <Polygon key={i} points={`30,70 ${p(a)} ${p(b)}`} fill={color} opacity={0.45} />;
        })}
      </>
    );
  }
  if (kind === 1) {
    return (
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <Line key={i} x1={-40 + i * 12} y1={95} x2={20 + i * 12} y2={-5} stroke={color} strokeWidth={4} opacity={0.45} />
        ))}
      </>
    );
  }
  return (
    <>
      {[12, 22, 32, 42, 52].map((r) => (
        <Circle key={r} cx={30} cy={36} r={r} stroke={color} strokeWidth={4} fill="none" opacity={0.45} />
      ))}
    </>
  );
}

/** The film's TMDB poster in the player's language, if there is one. */
export function posterUrl(cardId: string, lang: Lang): string | undefined {
  const paths = posterPaths[cardId];
  const path = paths?.[lang] ?? paths?.es ?? paths?.en;
  return path && `https://image.tmdb.org/t/p/w342${path}`;
}

/**
 * The film's real poster from TMDB. Underneath, and whenever the image
 * can't load (offline, say), an illustrated stand-in: genre colours,
 * a retro pattern and the year.
 */
export function Poster({ card, width = 84 }: { card: Card; width?: number }) {
  const { t, lang } = useT();
  const url = posterUrl(card.id, lang);
  const [failed, setFailed] = useState<string | null>(null);
  const look = LOOKS[card.genre];
  const height = width * 1.5;
  const s = width / 84;
  return (
    <View
      accessible
      accessibilityLabel={`${t(`genre.${card.genre}`)}, ${card.year}`}
      style={[styles.poster, { width, height, backgroundColor: look.bg, borderRadius: 10 * s }]}>
      <Svg width={width} height={height} viewBox="0 0 60 90" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        <Pattern kind={hash(card.id) % 3} color={look.accent} />
      </Svg>
      <View style={[styles.badge, { width: 46 * s, height: 46 * s, borderRadius: 23 * s, marginTop: 14 * s }]}>
        <Svg width={26 * s} height={26 * s} viewBox="0 0 24 24" fill="none">
          <Path d={look.icon} stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
      <View style={{ flex: 1 }} />
      <View style={[styles.foot, { paddingVertical: 5 * s }, look.foot && { backgroundColor: look.foot }]}>
        <Text style={[styles.genre, { fontSize: 8 * s, lineHeight: 11 * s }]} numberOfLines={1}>
          {t(`genre.${card.genre}`).toUpperCase()}
        </Text>
        <Text style={[styles.year, { fontSize: 17 * s, lineHeight: 21 * s }]}>{card.year}</Text>
      </View>
      {url && failed !== url && (
        // A new Image per film, so the last poster never shows on the next card.
        <Image
          key={url}
          source={url}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          onError={() => setFailed(url)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  poster: { overflow: 'hidden', alignItems: 'center' },
  badge: { backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  foot: { alignSelf: 'stretch', alignItems: 'center', backgroundColor: colors.ink },
  genre: { fontFamily: fonts.bold, color: colors.onAccent, letterSpacing: 0.6, opacity: 0.85 },
  year: { fontFamily: fonts.display, color: colors.onAccent },
});
