import { StyleSheet, useColorScheme, useWindowDimensions } from 'react-native';
import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';
import { palette } from '@ui/tokens';
import type { Colors } from '@ui/tokens';

const useDark = () => useColorScheme() === 'dark';

// one sheet per scheme, built once
export function themed<T extends Record<string, ViewStyle | TextStyle | ImageStyle>>(make: (color: Colors) => T) {
  const light = StyleSheet.create(make(palette.light));
  const dark = StyleSheet.create(make(palette.dark));
  return () => (useDark() ? dark : light);
}

export function useTheme() {
  const dark = useDark();
  const big = useWindowDimensions().fontScale > 1.35;
  return { dark, color: dark ? palette.dark : palette.light, big };
}
