import { Text, View } from 'react-native';
import { Button } from '@ui/Button';
import { themed, useTheme } from '@ui/theme';
import { font, radius, space } from '@ui/tokens';

const useStyles = themed((color) => ({
  inline: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  stacked: { gap: space.sm, alignItems: 'flex-start' },
  box: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: color.line },
  text: { fontSize: font.lg, color: color.text },
  grow: { flex: 1 },
  value: { minWidth: 48, textAlign: 'center' },
}));

export function Stepper({ label, value, text, onChange }: { label: string; value: number; text?: string; onChange: (v: number) => void }) {
  const styles = useStyles();
  const { big } = useTheme();
  return (
    <View style={big ? styles.stacked : styles.inline}>
      <Text style={[styles.text, !big && styles.grow]}>{label}</Text>
      <View style={styles.box}>
        <Button kind="bare" title="−" label={`${label} −`} onPress={() => onChange(value - 1)} />
        <Text style={[styles.text, styles.value]}>{text ?? value}</Text>
        <Button kind="bare" title="+" label={`${label} +`} onPress={() => onChange(value + 1)} />
      </View>
    </View>
  );
}
