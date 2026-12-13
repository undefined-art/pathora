import { Pressable, Text } from 'react-native';
import { useControl } from '@ui/control';
import { themed, useTheme } from '@ui/theme';
import { space } from '@ui/tokens';

const useStyles = themed((color) => ({
  primary: { backgroundColor: color.accent, borderColor: color.accent },
  primaryLabel: { color: color.onAccent },
  dangerLabel: { color: color.danger },
  tool: { flex: 1, paddingHorizontal: space.xs, backgroundColor: color.tint, borderColor: color.tint },
  toolWide: { flex: 0, flexGrow: 1, flexBasis: '45%' },
  toolLabel: { color: color.accent },
  row: { alignItems: 'flex-start', paddingVertical: space.sm },
  rowLabel: { fontWeight: '400', textAlign: 'left' },
  bare: { borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: space.sm },
}));

export function Button({
  title,
  onPress,
  kind = 'secondary',
  disabled,
  label,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger' | 'tool' | 'row' | 'bare';
  disabled?: boolean;
  label?: string;
}) {
  const control = useControl();
  const styles = useStyles();
  const { big } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        control.box,
        kind === 'primary' && styles.primary,
        kind === 'tool' && styles.tool,
        kind === 'tool' && big && styles.toolWide,
        kind === 'row' && styles.row,
        kind === 'bare' && styles.bare,
        (pressed || disabled) && control.pressed,
      ]}
    >
      <Text
        numberOfLines={kind === 'tool' ? 1 : undefined}
        adjustsFontSizeToFit={kind === 'tool'}
        maxFontSizeMultiplier={kind === 'tool' ? 2 : undefined}
        style={[
          control.label,
          kind === 'primary' && styles.primaryLabel,
          kind === 'danger' && styles.dangerLabel,
          kind === 'tool' && styles.toolLabel,
          kind === 'row' && styles.rowLabel,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}
