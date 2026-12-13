import { Camera, GeoJSONSource, Layer, TransformRequestManager } from '@maplibre/maplibre-react-native';
import type { CameraRef } from '@maplibre/maplibre-react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { schedule } from '@domain/schedule.ts';
import { placeName } from '@domain/types.ts';
import { useTrip } from '@hooks/useTrip';
import { useT } from '@i18n';
import { Chip, ChipBar, Fill, Item, Loading, MapCanvas, Panel, Txt, useRoutePaint } from '@ui';
import { boundsOf, toLines, toPoints } from '@features/map/geojson';

TransformRequestManager.addHeader({ name: 'User-Agent', value: 'Pathora/1.0 (travel planner app)' });

export default function MapScreen() {
  const { t, lang } = useT();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [trip] = useTrip(id);
  const [day, setDay] = useState(0);
  const [selected, setSelected] = useState(-1);
  const camera = useRef<CameraRef>(null);
  const paint = useRoutePaint();
  if (!trip) return <Loading />;

  const shown = trip.days.map((_, i) => i).filter((i) => day === -1 || i === day);
  const routes = shown.map((i) => schedule(trip, i).slots.map((s) => s.place));
  const places = routes.flat();
  const coords = places.length ? places : trip.stops;
  const bounds = boundsOf(coords);
  const points = toPoints(places);
  const lines = toLines(routes);

  return (
    <Fill>
      <Stack.Screen options={{ title: t('map'), headerTransparent: false }} />
      <ChipBar>
        <Chip title={t('allDays')} on={day === -1} onPress={() => (setDay(-1), setSelected(-1))} />
        {trip.days.map((d, i) => (
          <Chip key={i} title={`${t('day')} ${i + 1}`} on={day === i} onPress={() => (setDay(i), setSelected(-1))} />
        ))}
      </ChipBar>
      <MapCanvas key={day}>
        <Camera ref={camera} initialViewState={{ bounds, padding: { top: 40, right: 40, bottom: 40, left: 40 } }} />
        <GeoJSONSource id="lines" data={lines}>
          <Layer id="route" type="line" paint={paint.line} />
        </GeoJSONSource>
        <GeoJSONSource id="points" data={points}>
          <Layer id="dot" type="circle" paint={paint.dot} />
          <Layer
            id="number"
            type="symbol"
            layout={{ 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-allow-overlap': true }}
            paint={paint.number}
          />
        </GeoJSONSource>
      </MapCanvas>
      <Panel>
        {places.map((p, n) => (
          <Item
            key={`${p.id}-${n}`}
            title={`${n + 1}. ${placeName(p, lang)}`}
            selected={selected === n}
            onPress={() => {
              setSelected(n);
              camera.current?.flyTo({ center: [p.lon, p.lat], zoom: 17.5, duration: 600 });
            }}
          />
        ))}
        <Txt variant="muted">{t('offlineHint')}</Txt>
      </Panel>
    </Fill>
  );
}
