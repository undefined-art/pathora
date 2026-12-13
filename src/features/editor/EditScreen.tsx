import { Stack } from 'expo-router';
import { ActivityIndicator } from 'react-native';
import { useT } from '@i18n';
import { Button, Card, Disclosure, Screen, Stepper, Title, Txt } from '@ui';
import { CityList } from '@features/editor/CityList';
import { CitySearch } from '@features/editor/CitySearch';
import { clamp } from '@features/editor/clamp';
import { DateField } from '@features/editor/DateField';
import { MoreOptions } from '@features/editor/MoreOptions';
import { useTripForm } from '@features/editor/useTripForm';

export default function EditScreen() {
  const { t } = useT();
  const { id, name, setName, settings, set, stops, setStops, setStop, options, setOptions, busy, error, stale, save } = useTripForm();

  return (
    <Screen>
      <Stack.Screen options={{ title: t(id === undefined ? 'newTrip' : 'editTrip') }} />
      <Title>{t('stops')}</Title>
      {stops.length > 0 && <CityList stops={stops} setStops={setStops} />}
      {stops.length < 20 && (
        <CitySearch
          placeholder={t('searchCity')}
          cities
          onPick={(h) =>
            setStops((list) =>
              list.some((s) => s.lat === h.lat && s.lon === h.lon)
                ? list
                : [...list, { name: h.name, country: h.country, lat: h.lat, lon: h.lon, days: null, lodging: null, places: [] }],
            )
          }
        />
      )}

      <Card>
        <Stepper label={t('totalDays')} value={settings.totalDays} onChange={(v) => set({ totalDays: clamp(v, 1, 60) })} />
        <DateField value={settings.startDate} onChange={(startDate) => set({ startDate })} />
      </Card>

      <Disclosure
        title={t('options')}
        open={options}
        onToggle={() => setOptions(!options)}
        summary={[
          settings.interests.length ? settings.interests.map((c) => t(c)).join(', ') : t('allInterests'),
          t(settings.pace),
          t(settings.transport),
          `${settings.dayStart}:00–${settings.dayEnd}:00`,
        ].join(' · ')}
      />

      {options && <MoreOptions name={name} setName={setName} settings={settings} set={set} stops={stops} setStop={setStop} />}

      {!!error && <Txt variant="error">{error}</Txt>}
      {!!busy && (
        <>
          <ActivityIndicator />
          <Txt variant="muted">{busy}</Txt>
        </>
      )}
      <Button kind="primary" title={t(stale ? 'save' : 'saveOnly')} onPress={save} disabled={!!busy} />
    </Screen>
  );
}
