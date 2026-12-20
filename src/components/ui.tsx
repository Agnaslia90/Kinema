import type { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { avatarTextColor, border, colors, fonts, radius } from '@/theme';
import { Decor } from './decor';
import { NavBar, type NavTab } from './navbar';

/** Full-screen page: dark background, 90s shapes behind, safe-area padding. */
export function Screen({
  children,
  decor = 'a',
  nav,
}: {
  children: ReactNode;
  decor?: 'a' | 'b';
  /** Shows the bottom bar; `null` shows it with no tab highlighted. */
  nav?: NavTab | null;
}) {
  return (
    <View style={styles.screen}>
      <Decor variant={decor} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {children}
        {nav !== undefined && <NavBar active={nav} />}
      </SafeAreaView>
    </View>
  );
}

/** A centred card over a dimmed screen. */
export function Sheet({
  visible,
  onClose,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Shadowed offset={6} borderRadius={radius.lg} style={{ alignSelf: 'stretch' }}>
          <View style={styles.sheet}>{children}</View>
        </Shadowed>
      </View>
    </Modal>
  );
}

/** A box with the flat, offset 90s shadow (works the same on iOS, Android and web). */
export function Shadowed({
  children,
  offset = 4,
  shadowColor = colors.shadow,
  borderRadius = radius.md,
  style,
}: {
  children: ReactNode;
  offset?: number;
  shadowColor?: string;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ paddingRight: offset, paddingBottom: offset }, style]}>
      <View
        style={[
          StyleSheet.absoluteFill,
          { top: offset, left: offset, backgroundColor: shadowColor, borderRadius },
        ]}
      />
      {children}
    </View>
  );
}

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: 'primary' | 'secondary';
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, variant = 'primary', style, disabled, ...rest }: ButtonProps) {
  const primary = variant === 'primary';
  return (
    <Shadowed style={[style, disabled && { opacity: 0.45 }]}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: primary ? colors.pink : colors.card },
          pressed && { transform: [{ translateX: 2 }, { translateY: 2 }] },
        ]}
        {...rest}>
        <Text style={[styles.buttonText, { color: primary ? colors.onAccent : colors.ink }]}>{label}</Text>
      </Pressable>
    </Shadowed>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Shadowed offset={6} borderRadius={radius.lg} style={style}>
      <View style={[styles.card, { flex: 1 }]}>{children}</View>
    </Shadowed>
  );
}

export function Avatar({
  name,
  color,
  size = 40,
  selected,
}: {
  name: string;
  color: string;
  size?: number;
  /** Pass a boolean to reserve room for the selection ring (ink, then light). */
  selected?: boolean;
}) {
  const face = (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          borderWidth: size >= 100 ? 4 : border,
        },
      ]}>
      <Text
        style={{
          fontFamily: fonts.display,
          fontSize: Math.round(size * 0.42),
          color: avatarTextColor(color),
          includeFontPadding: false,
        }}>
        {name.trim().charAt(0).toUpperCase()}
      </Text>
    </View>
  );
  if (selected === undefined) return face;
  const ring = size + 14;
  return (
    <View
      style={[
        styles.ring,
        { width: ring, height: ring, borderRadius: ring / 2 },
        selected && { borderColor: colors.text, backgroundColor: colors.ink },
      ]}>
      {face}
    </View>
  );
}

export function Title({ style, ...props }: TextProps & { style?: StyleProp<TextStyle> }) {
  return <Text accessibilityRole="header" style={[styles.title, style]} {...props} />;
}

export function Body({ style, ...props }: TextProps & { style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.body, style]} {...props} />;
}

export function Chip({ label, color = colors.yellow }: { label: string; color?: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: color }]}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  safe: { flex: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  button: {
    minHeight: 50,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonText: { fontFamily: fonts.bold, fontSize: 16 },
  card: {
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  avatar: { alignItems: 'center', justifyContent: 'center', borderColor: colors.ink },
  ring: { alignItems: 'center', justifyContent: 'center', borderWidth: border, borderColor: 'transparent' },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.text,
    transform: [{ rotate: '-2deg' }],
  },
  body: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  chip: {
    alignSelf: 'flex-start',
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  chipText: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(18, 14, 42, 0.6)',
  },
  sheet: {
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.lg,
    padding: 18,
    gap: 12,
  },
});
