import { Pressable, Text, View } from 'react-native';
import { useControl } from '@ui/control';
import { Field } from '@ui/layout';
import { themed } from '@ui/theme';
import { radius, space, TOUCH } from '@ui/tokens';

const useStyles = themed((color) => ({
  track: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, padding: space.xs, borderRadius: radius.md, backgroundColor: color.tint },
  segment: { flexGrow: 1, minHeight: TOUCH, paddingHorizontal: space.sm + 2, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
}));

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; title: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  const control = useControl();
  const styles = useStyles();
  return (
    <Field label={label}>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.track}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => onChange(o.value)}
              style={({ pressed }) => [styles.segment, on && control.selected, pressed && control.pressed]}
            >
              <Text style={[control.label, on && control.selectedLabel]}>{o.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </Field>
  );
}
