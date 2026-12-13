import type { ReactNode } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, SectionList, Text, View } from 'react-native';
import type { SectionListData, SectionListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themed, useTheme } from '@ui/theme';
import { font, radius, space } from '@ui/tokens';

const useStyles = themed((color) => ({
  fill: { flex: 1, backgroundColor: color.bg },
  center: { justifyContent: 'center', padding: space.xl, gap: space.md },
  page: { backgroundColor: color.bg },
  screen: { padding: space.lg, paddingBottom: space.xxl, gap: space.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  between: { justifyContent: 'space-between' },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  card: { backgroundColor: color.card, borderRadius: radius.md, padding: space.md, gap: space.sm, borderWidth: 0.5, borderColor: color.line },
  field: { gap: space.sm - 2 },
  label: { fontSize: font.sm, color: color.muted },
  inline: { flexDirection: 'row', gap: space.sm },
  stacked: { gap: space.sm },
  grow: { flex: 1 },
  loading: { marginTop: space.xxl },
  sectionTitle: { fontSize: font.xl, fontWeight: '700', color: color.text, backgroundColor: color.bg },
  footer: { padding: space.lg, gap: space.sm, borderTopWidth: 1, borderTopColor: color.line },
  chipBar: { flexGrow: 0 },
  chipBarContent: { padding: space.sm, gap: space.sm },
  panel: { maxHeight: 220 },
  panelContent: { padding: space.md, gap: space.xs },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, backgroundColor: color.tint },
}));

export function Screen({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.screen}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentInsetAdjustmentBehavior="automatic"
    >
      {children}
    </ScrollView>
  );
}

// full height, for screens that manage their own scrolling
export function Fill({ center, children }: { center?: boolean; children: ReactNode }) {
  const styles = useStyles();
  return <View style={[styles.fill, center && styles.center]}>{children}</View>;
}

export function Row({ between, children }: { between?: boolean; children: ReactNode }) {
  const styles = useStyles();
  return <View style={[styles.row, between && styles.between]}>{children}</View>;
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <View style={useStyles().toolbar}>{children}</View>;
}

export function Card({ onPress, children }: { onPress?: () => void; children: ReactNode }) {
  const styles = useStyles();
  if (!onPress) return <View style={styles.card}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
      {children}
    </Pressable>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

// stacks under the input when text is large
export function WithAction({ action, children }: { action: ReactNode; children: ReactNode }) {
  const styles = useStyles();
  const { big } = useTheme();
  return (
    <View style={big ? styles.stacked : styles.inline}>
      <View style={big ? undefined : styles.grow}>{children}</View>
      {action}
    </View>
  );
}

export function Loading() {
  return <ActivityIndicator style={useStyles().loading} />;
}

export function SectionScreen<T>({
  sections,
  keyExtractor,
  header,
  renderItem,
}: {
  sections: SectionListData<T, { title: string }>[];
  keyExtractor: (item: T, index: number) => string;
  header: React.ReactElement;
  renderItem: SectionListRenderItem<T, { title: string }>;
}) {
  const styles = useStyles();
  return (
    <SectionList
      style={styles.grow}
      contentContainerStyle={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      sections={sections}
      keyExtractor={keyExtractor}
      ListHeaderComponent={header}
      renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
      renderItem={renderItem}
    />
  );
}

export function Footer({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const { bottom } = useSafeAreaInsets();
  return <View style={[styles.footer, { paddingBottom: Math.max(bottom, space.lg) }]}>{children}</View>;
}

export function ChipBar({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <ScrollView horizontal style={styles.chipBar} contentContainerStyle={styles.chipBarContent}>
      {children}
    </ScrollView>
  );
}

export function Panel({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <ScrollView style={styles.panel} contentContainerStyle={styles.panelContent}>
      {children}
    </ScrollView>
  );
}

export function Photo({ uri, label }: { uri: string; label: string }) {
  return <Image accessibilityLabel={label} source={{ uri, headers: { 'User-Agent': 'Pathora/1.0 (travel planner app)' } }} style={useStyles().photo} />;
}
