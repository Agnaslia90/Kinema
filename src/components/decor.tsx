import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';

import { colors } from '@/theme';

/** The 90s shapes around the edges of every screen. Purely decorative. */
export function Decor({ variant = 'a' }: { variant?: 'a' | 'b' }) {
  const flip = variant === 'b';
  // Pattern ids must be unique: on web, stacked screens share one document.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const stripes = `stripes-${uid}`;
  const checks = `checks-${uid}`;
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {/* striped triangle, top corner */}
      <Svg
        width={70}
        height={62}
        viewBox="0 0 70 62"
        style={[styles.abs, flip ? { top: -16, right: -22 } : { top: -16, left: -22 }, { transform: [{ rotate: '-14deg' }] }]}>
        <Defs>
          <Pattern id={stripes} width={11} height={11} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <Rect width={6} height={11} fill={colors.pink} />
          </Pattern>
        </Defs>
        <Path d="M35 2 L68 60 L2 60 Z" fill={`url(#${stripes})`} />
      </Svg>

      {/* squiggle */}
      <Svg width={90} height={26} viewBox="0 0 90 26" style={[styles.abs, flip ? { top: 70, left: -14 } : { top: 96, right: -14 }]}>
        <Path
          d="M3 13c9-11 13-11 21 0s12 11 21 0 13-11 21 0 12 11 21 0"
          fill="none"
          stroke={flip ? colors.lilac : colors.cyan}
          strokeWidth={5}
          strokeLinecap="round"
        />
      </Svg>

      {/* checkered circle */}
      <Svg width={72} height={72} viewBox="0 0 72 72" style={[styles.abs, flip ? { top: 260, left: -36 } : { top: 240, right: -36 }]}>
        <Defs>
          <Pattern id={checks} width={14} height={14} patternUnits="userSpaceOnUse">
            <Rect width={7} height={7} fill={colors.yellow} />
            <Rect x={7} y={7} width={7} height={7} fill={colors.yellow} />
          </Pattern>
        </Defs>
        <Circle cx={36} cy={36} r={33} fill={`url(#${checks})`} stroke={colors.text} strokeWidth={3} />
      </Svg>

      {/* dots */}
      <Svg width={80} height={80} viewBox="0 0 80 80" style={[styles.abs, flip ? { bottom: 150, right: -40 } : { bottom: 170, left: -40 }]}>
        {Array.from({ length: 49 }, (_, i) => {
          const x = 5 + (i % 7) * 11.5;
          const y = 5 + Math.floor(i / 7) * 11.5;
          const inside = (x - 40) ** 2 + (y - 40) ** 2 < 38 ** 2;
          return inside ? <Circle key={i} cx={x} cy={y} r={2.6} fill={flip ? colors.pink : colors.cyan} /> : null;
        })}
      </Svg>

      {/* yellow square */}
      <View style={[styles.abs, styles.square, flip ? { top: 330, right: -14 } : { top: 300, left: -14 }]} />

      {/* small ring */}
      <View style={[styles.abs, styles.ring, flip ? { bottom: 70, left: 26 } : { bottom: 70, right: 30 }]} />

      {/* striped bar */}
      <Svg
        width={26}
        height={90}
        viewBox="0 0 26 90"
        style={[styles.abs, flip ? { top: 150, right: -12 } : { top: 380, right: -12 }, { transform: [{ rotate: flip ? '-18deg' : '18deg' }] }]}>
        {Array.from({ length: 8 }, (_, i) => (
          <Rect key={i} y={i * 12} width={26} height={8} fill={colors.lilac} />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <Rect key={`w${i}`} y={i * 12 + 8} width={26} height={4} fill={colors.text} />
        ))}
      </Svg>

      {/* scribble */}
      <Svg width={70} height={90} viewBox="0 0 70 90" style={[styles.abs, flip ? { top: 110, left: -34 } : { bottom: 160, right: -18 }]}>
        <Path
          d="M8 6c30 4 40 14 10 22s-20 20 14 24-6 20 30 30"
          fill="none"
          stroke={colors.text}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </Svg>

      {/* small triangle */}
      <Svg width={40} height={36} viewBox="0 0 40 36" style={[styles.abs, flip ? { bottom: 120, right: 12 } : { top: 128, right: 34 }, { transform: [{ rotate: '14deg' }] }]}>
        <Path d="M20 3l17 30H3z" fill={colors.yellow} stroke={colors.ink} strokeWidth={3} strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  square: { width: 30, height: 30, backgroundColor: colors.yellow, transform: [{ rotate: '20deg' }] },
  ring: { width: 18, height: 18, borderRadius: 9, borderWidth: 4, borderColor: colors.cyan },
});
