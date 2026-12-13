import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { listTrips } from '@data/db';
import type { Trip } from '@domain/types.ts';
import { useT } from '@i18n';
import { Button, Card, Screen, Title, Toolbar, Txt } from '@ui';
import { importTrip } from '@features/trips/importTrip';

export default function TripsScreen() {
  const { t } = useT();
  const [trips, setTrips] = useState<{ id: number; trip: Trip }[] | null>(null);
  const reload = () => listTrips().then(setTrips, (e) => Alert.alert(t('error'), String(e)));
  useFocusEffect(
    useCallback(() => {
      reload();
    }, []),
  );

  const onImport = async () => {
    try {
      if (await importTrip()) reload();
    } catch (e) {
      Alert.alert(t('badFile'), e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: t('trips') }} />
      <Button kind="primary" title={t('newTrip')} onPress={() => router.push('/edit')} />
      {trips?.length === 0 && <Txt variant="muted">{t('noTrips')}</Txt>}
      {trips?.map(({ id, trip }) => (
        <Card key={id} onPress={() => router.push({ pathname: '/trip', params: { id } })}>
            <Title>{trip.name}</Title>
            <Txt variant="muted">
              {trip.stops.map((s) => s.name).join(' → ')} · {trip.days.length} {t(trip.days.length === 1 ? 'dayOne' : 'dayMany')}
            </Txt>
        </Card>
      ))}
      <Toolbar>
        <Button kind="tool" title={t('import')} onPress={onImport} />
        <Button kind="tool" title={t('appSettings')} onPress={() => router.push('/settings')} />
      </Toolbar>
    </Screen>
  );
}
