import { TextInput } from 'react-native';
import type { TextInputProps } from 'react-native';
import { themed, useTheme } from '@ui/theme';
import { font, radius, space, TOUCH } from '@ui/tokens';

const useStyles = themed((color) => ({
  input: { minHeight: TOUCH, borderWidth: 1, borderColor: color.field, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: font.lg, color: color.text, backgroundColor: color.card },
}));

export function Input(props: Omit<TextInputProps, 'style'>) {
  const { color } = useTheme();
  return <TextInput placeholderTextColor={color.muted} accessibilityLabel={props.placeholder} {...props} style={useStyles().input} />;
}
