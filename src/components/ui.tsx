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

import { avatarTextColor, border, colors, fonts, radius, shadow } from '@/theme';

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
        <View style={styles.sheet}>{children}</View>
      </View>
    </Modal>
  );
}

/** A box with the soft drop shadow used by cards and buttons. */
export function Shadowed({
  children,
  borderRadius = radius.md,
  style,
}: {
  children: ReactNode;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[{ borderRadius, boxShadow: shadow }, style]}>{children}</View>;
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
          !primary && { borderColor: colors.cardBorder },
          pressed && { opacity: 0.85 },
        ]}
        {...rest}>
        <Text style={[styles.buttonText, { color: primary ? colors.onAccent : colors.ink }]}>{label}</Text>
      </Pressable>
    </Shadowed>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Shadowed borderRadius={radius.lg} style={style}>
      <View style={[styles.card, { flex: 1 }]}>{children}</View>
    </Shadowed>
  );
}

export function Avatar({
  name,
  color,
  size = 36,
  selected,
  outlined,
}: {
  name: string;
  color: string;
  size?: number;
  /** Pass a boolean to reserve room for the selection ring. */
  selected?: boolean;
  /** A light outline, so a lilac avatar still shows on the lilac band. */
  outlined?: boolean;
}) {
  const face = (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        outlined && { borderWidth: 2, borderColor: colors.card },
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
  const ring = size + 12;
  return (
    <View
      style={[
        styles.ring,
        { width: ring, height: ring, borderRadius: ring / 2 },
        selected && { borderColor: colors.ink },
      ]}>
      {face}
    </View>
  );
}

export function Title({ style, ...props }: TextProps & { style?: StyleProp<TextStyle> }) {
  return <Text accessibilityRole="header" style={[styles.title, style]} {...props} />;
}

/**
 * Title block for the lilac band. The slot above the title has a fixed height,
 * so titles sit at the same place on every screen.
 */
export function ScreenHeader({
  title,
  subtitle,
  top,
  center = false,
}: {
  title: string;
  subtitle?: string;
  top?: ReactNode;
  center?: boolean;
}) {
  const align = center ? ({ textAlign: 'center' } as const) : undefined;
  return (
    <View style={styles.header}>
      <View style={[styles.headerTop, center && { justifyContent: 'center' }]}>{top}</View>
      <Title style={align}>{title}</Title>
      {subtitle ? <Body style={[styles.subtitle, align]}>{subtitle}</Body> : null}
    </View>
  );
}

export function Body({ style, ...props }: TextProps & { style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.body, style]} {...props} />;
}

export function Chip({ label, color = colors.card }: { label: string; color?: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: color }]}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    borderWidth: border,
    borderColor: 'transparent',
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonText: { fontFamily: fonts.bold, fontSize: 15 },
  card: { backgroundColor: colors.card, borderWidth: border, borderColor: colors.cardBorder, borderRadius: radius.lg, overflow: 'hidden' },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  ring: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: colors.ink },
  header: { gap: 2 },
  headerTop: { height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  subtitle: { color: colors.onBandMuted },
  body: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  chip: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { fontFamily: fonts.bold, fontSize: 11, color: colors.ink },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(18, 14, 42, 0.55)',
  },
  sheet: { backgroundColor: colors.bg, borderRadius: radius.lg, padding: 18, gap: 10 },
});
