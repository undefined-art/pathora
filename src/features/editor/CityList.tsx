import { orderRoute } from '@domain/route.ts';
import type { Stop } from '@domain/types.ts';
import { useT } from '@i18n';
import { Button, Card, Row, Txt } from '@ui';

export function CityList({ stops, setStops }: { stops: Stop[]; setStops: (stops: Stop[]) => void }) {
  const { t } = useT();
  const move = (i: number, by: number) => {
    const next = [...stops];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    setStops(next);
  };
  return (
    <Card>
      {stops.map((s, i) => (
        <Row key={`${s.lat},${s.lon}`}>
          <Txt grow>
            {s.name}, {s.country}
          </Txt>
          {stops.length > 1 && (
            <>
              <Button kind="bare" title="↑" label={`${t('up')}: ${s.name}`} disabled={i === 0} onPress={() => move(i, -1)} />
              <Button kind="bare" title="↓" label={`${t('down')}: ${s.name}`} disabled={i === stops.length - 1} onPress={() => move(i, 1)} />
            </>
          )}
          <Button kind="bare" title="✕" label={`${t('remove')}: ${s.name}`} onPress={() => setStops(stops.filter((_, j) => j !== i))} />
        </Row>
      ))}
      {stops.length > 2 && (
        <Button
          title={t('optimizeOrder')}
          onPress={() => {
            const rest = stops.slice(1);
            setStops([stops[0], ...orderRoute(rest, stops[0]).map((i) => rest[i])]);
          }}
        />
      )}
    </Card>
  );
}
