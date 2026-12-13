import { Pressable, Text } from 'react-native';
import { useControl } from '@ui/control';
import { Row } from '@ui/layout';

export function Chip({ title, on, onPress }: { title: string; on: boolean; onPress: () => void }) {
  const control = useControl();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[control.box, on && control.selected]}>
      <Text style={[control.label, on && control.selectedLabel]}>{title}</Text>
    </Pressable>
  );
}

export function ChipGroup<T extends string>({ options, selected, onChange }: { options: readonly { value: T; title: string }[]; selected: T[]; onChange: (next: T[]) => void }) {
  return (
    <Row>
      {options.map(({ value, title }) => {
        const on = selected.includes(value);
        return <Chip key={value} title={title} on={on} onPress={() => onChange(on ? selected.filter((x) => x !== value) : [...selected, value])} />;
      })}
    </Row>
  );
}
