import { Map } from '@maplibre/maplibre-react-native';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '@ui/theme';

const styles = StyleSheet.create({ map: { flex: 1 } });

export function MapCanvas({ children }: { children: ReactNode }) {
  return (
    <Map style={styles.map} mapStyle="https://tiles.openfreemap.org/styles/liberty">
      {children}
    </Map>
  );
}

export function useRoutePaint() {
  const { color } = useTheme();
  return {
    line: { 'line-color': color.accent, 'line-width': 3, 'line-dasharray': [2, 1] },
    dot: { 'circle-color': color.accent, 'circle-radius': 12, 'circle-stroke-width': 2, 'circle-stroke-color': color.onAccent },
    number: { 'text-color': color.onAccent },
  };
}
