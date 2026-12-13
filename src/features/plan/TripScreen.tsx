import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { deleteTrip } from '@data/db';
import { generatePlan } from '@domain/planner.ts';
import { placeName } from '@domain/types.ts';
import { useTrip } from '@hooks/useTrip';
import { useT } from '@i18n';
import { Button, Card, Loading, Screen, Title, Toolbar, Txt, useConfirm } from '@ui';
import { DayCard } from '@features/plan/DayCard';
import { SharePanel } from '@features/plan/SharePanel';

export default function TripScreen() {
  const { t, lang } = useT();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [trip, update] = useTrip(id);
  const [open, setOpen] = useState('');
  const [sharing, setSharing] = useState(false);
  const confirm = useConfirm();
  if (!trip) return <Loading />;

  const planned = new Set(trip.days.flatMap((d) => d.visits.map((v) => v.placeId)));
  const unplanned = trip.stops.flatMap((s) => s.places).filter((p) => trip.must.includes(p.id) && !planned.has(p.id));

  return (
    <Screen>
      <Stack.Screen options={{ title: trip.name }} />
      <Toolbar>
        <Button kind="tool" title={t('places')} onPress={() => router.push({ pathname: '/places', params: { id } })} />
        <Button kind="tool" title={t('map')} onPress={() => router.push({ pathname: '/map', params: { id } })} />
        <Button kind="tool" title={t('edit')} onPress={() => router.push({ pathname: '/edit', params: { id } })} />
        <Button kind="tool" title={t('share')} onPress={() => setSharing(!sharing)} />
      </Toolbar>
      {sharing && <SharePanel trip={trip} />}

      {trip.days.map((_, i) => (
        <DayCard key={i} trip={trip} tripId={id} index={i} open={open} setOpen={setOpen} update={update} />
      ))}
      {unplanned.length > 0 && (
        <Card>
          <Title>{t('unplanned')}</Title>
          {unplanned.map((p) => (
            <Txt key={p.id}>
              {placeName(p, lang)}
            </Txt>
          ))}
        </Card>
      )}
      <Button title={t('rebuild')} onPress={() => confirm(t('rebuildConfirm'), t('rebuild'), () => update({ ...trip, days: generatePlan(trip) }))} />
      <Txt variant="muted">{t('estimate')}</Txt>
      <Button
        kind="danger"
        title={t('delete')}
        onPress={() => confirm(t('deleteConfirm'), t('delete'), () => deleteTrip(id).then(() => router.back(), (e) => Alert.alert(t('error'), String(e))))}
      />
    </Screen>
  );
}
