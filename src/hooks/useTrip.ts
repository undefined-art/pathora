import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { loadTrip, onTripSaved, saveTrip } from '@data/db';
import type { Trip } from '@domain/types.ts';
import { useT } from '@i18n';

export function useTrip(id: number) {
  const { t } = useT();
  const [trip, setTrip] = useState<Trip | null>(null);
  useEffect(() => {
    loadTrip(id).then(setTrip, (e) => Alert.alert(t('error'), String(e)));
    return onTripSaved((savedId, next) => savedId === id && setTrip(next));
  }, [id]);
  const update = (next: Trip) => {
    saveTrip(next, id).catch((e) => Alert.alert(t('error'), String(e)));
  };
  return [trip, update] as const;
}
