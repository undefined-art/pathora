import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { fetchPlaces } from '@data/api';
import { loadTrip, saveTrip } from '@data/db';
import { loadDefaults } from '@data/preferences';
import { generatePlan, needsRebuild } from '@domain/planner.ts';
import { defaultSettings } from '@domain/types.ts';
import type { Settings, Stop, Trip } from '@domain/types.ts';
import { useT } from '@i18n';
import { useConfirm } from '@ui';

export function useTripForm() {
  const { t } = useT();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const [name, setName] = useState('');
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [stops, setStops] = useState<Stop[]>([]);
  const [old, setOld] = useState<Trip | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const confirm = useConfirm();
  const [options, setOptions] = useState(false);
  const initial = useRef(JSON.stringify(['', defaultSettings(), []]));

  const dirty = JSON.stringify([name, settings, stops]) !== initial.current;
  // don't dispatch data.action here, it loops
  const allow = usePreventRemove(dirty, ({ repeat }) => confirm(t('discardConfirm'), t('discard'), repeat));

  useEffect(() => {
    if (id === undefined) {
      loadDefaults().then(
        (s) => {
          initial.current = JSON.stringify(['', s, []]);
          setSettings(s);
        },
        (e) => setError(String(e)),
      );
      return;
    }
    loadTrip(id).then((trip) => {
      if (!trip) return;
      initial.current = JSON.stringify([trip.name, trip.settings, trip.stops]);
      setOld(trip);
      setName(trip.name);
      setSettings(trip.settings);
      setStops(trip.stops);
    });
  }, [id]);

  const set = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));
  const setStop = (i: number, patch: Partial<Stop>) => setStops((list) => list.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const fail = (e: unknown) => setError(`${t('error')}: ${e instanceof Error ? e.message : e}`);
  const commit = async (trip: Trip) => {
    const savedId = await saveTrip(trip, id);
    allow();
    if (id === undefined) router.replace({ pathname: '/trip', params: { id: savedId } });
    else router.back();
  };

  const save = async () => {
    setError('');
    const needed = stops.reduce((sum, s) => sum + (s.days ?? 1), 0);
    if (!stops.length) return setError(t('needStop'));
    const hidden = needed > settings.totalDays ? 'needDays' : settings.dayEnd <= settings.dayStart ? 'badHours' : null;
    if (hidden) {
      setOptions(true);
      return setError(t(hidden));
    }
    try {
      const filled = [...stops];
      for (let i = 0; i < filled.length; i++) {
        if (filled[i].places.length) continue;
        setBusy(`${t('loading')} ${filled[i].name}`);
        filled[i] = { ...filled[i], places: await fetchPlaces(filled[i]) };
        setStops([...filled]);
      }
      const trip: Trip = {
        name: name.trim() || filled.map((s) => s.name).join(' – '),
        settings,
        stops: filled,
        days: old?.days ?? [],
        must: old?.must ?? [],
        excluded: old?.excluded ?? [],
      };
      if (old && !needsRebuild(old, trip)) return await commit(trip);
      const rebuilt = { ...trip, days: generatePlan(trip, old?.stops) };
      if (old) confirm(t('rebuildConfirm'), t('rebuild'), () => commit(rebuilt).catch(fail));
      else await commit(rebuilt);
    } catch (e) {
      fail(e);
    } finally {
      setBusy('');
    }
  };

  const stale = !old || needsRebuild(old, { ...old, settings, stops });
  return { id, name, setName, settings, set, stops, setStops, setStop, options, setOptions, busy, error, stale, save };
}
