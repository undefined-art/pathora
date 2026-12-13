import type { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';
import { themed } from '@ui/theme';
import { font, TOUCH } from '@ui/tokens';

const useStyles = themed((color) => ({
  body: { fontSize: font.lg, color: color.text },
  muted: { fontSize: font.sm, color: color.muted },
  error: { fontSize: font.md, color: color.danger },
  title: { fontSize: font.xl, fontWeight: '700', color: color.text },
  grow: { flexGrow: 1, flexShrink: 1 },
  link: { minHeight: TOUCH, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
}));

export function Txt({ variant = 'body', grow, children }: { variant?: 'body' | 'muted' | 'error'; grow?: boolean; children: ReactNode }) {
  const styles = useStyles();
  return <Text style={[styles[variant], grow && styles.grow]}>{children}</Text>;
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" style={useStyles().title}>
      {children}
    </Text>
  );
}

export function Link({ onPress, children }: { onPress: () => void; children: ReactNode }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={styles.link}>
      <Text style={[styles.muted, styles.underline]}>{children}</Text>
    </Pressable>
  );
}
