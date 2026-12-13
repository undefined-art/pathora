import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Row } from '@ui/layout';
import { themed, useTheme } from '@ui/theme';
import { font, radius, space, TOUCH } from '@ui/tokens';

const useStyles = themed((color) => ({
  item: { minHeight: TOUCH, justifyContent: 'center' },
  title: { fontSize: font.lg, color: color.text },
  selected: { fontWeight: '700', color: color.accent },
  subtitle: { fontSize: font.sm, color: color.muted },
  chevron: { fontSize: font.xl, color: color.muted },
  timeline: { borderTopWidth: 0.5, borderTopColor: color.line, paddingTop: space.sm, gap: space.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: TOUCH },
  headStacked: { flexDirection: 'column', alignItems: 'stretch', gap: space.xs },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: space.sm },
  time: { fontSize: font.md, fontWeight: '700', color: color.accent, minWidth: 46, fontVariant: ['tabular-nums'] },
  grow: { flex: 1 },
  disclosure: { backgroundColor: color.card, borderRadius: radius.md, padding: space.md, gap: space.sm, borderWidth: 0.5, borderColor: color.line },
  heading: { flexShrink: 1, fontSize: font.xl, fontWeight: '700', color: color.text },
}));

export function Item({ title, subtitle, selected, onPress }: { title: string; subtitle?: string; selected?: boolean; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={styles.item}>
      <Text style={[styles.title, selected && styles.selected]}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </Pressable>
  );
}

type TimelineProps = { time: string; title: string; subtitle: string; expanded: boolean; onToggle: () => void; children: ReactNode };

export function TimelineRow({ time, title, subtitle, expanded, onToggle, children }: TimelineProps) {
  const styles = useStyles();
  const { big } = useTheme();
  const chevron = <Text style={styles.chevron}>{expanded ? '▴' : '▾'}</Text>;
  return (
    <View style={styles.timeline}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${time}, ${title}, ${subtitle}`}
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={[styles.head, big && styles.headStacked]}
      >
        <View style={styles.between}>
          <Text style={styles.time}>{time}</Text>
          {big && chevron}
        </View>
        <View style={big ? undefined : styles.grow}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        {!big && chevron}
      </Pressable>
      {expanded && <Row>{children}</Row>}
    </View>
  );
}

export function Disclosure({ title, summary, open, onToggle }: { title: string; summary: string; open: boolean; onToggle: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={onToggle} style={styles.disclosure}>
      <View style={styles.between}>
        <Text style={styles.heading}>{title}</Text>
        <Text style={styles.chevron}>{open ? '▴' : '▾'}</Text>
      </View>
      <Text style={styles.subtitle}>{summary}</Text>
    </Pressable>
  );
}
