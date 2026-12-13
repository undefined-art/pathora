import { useState } from 'react';
import { CATEGORIES, PACES, TRANSPORTS } from '@domain/types.ts';
import type { Settings, Stop } from '@domain/types.ts';
import { useT } from '@i18n';
import { Button, Card, ChipGroup, Field, Input, Row, Segmented, Stepper, Title, Txt } from '@ui';
import { CitySearch } from '@features/editor/CitySearch';
import { clamp } from '@features/editor/clamp';

type Props = {
  name: string;
  setName: (name: string) => void;
  settings: Settings;
  set: (patch: Partial<Settings>) => void;
  stops: Stop[];
  setStop: (i: number, patch: Partial<Stop>) => void;
};

export function MoreOptions({ name, setName, settings, set, stops, setStop }: Props) {
  const { t } = useT();
  const [lodging, setLodging] = useState<string[]>([]);
  return (
    <>
      <Input placeholder={t('tripName')} value={name} onChangeText={setName} maxLength={100} />

      <Card>
        <Field label={t('interests')}>
          <ChipGroup options={CATEGORIES.map((c) => ({ value: c, title: t(c) }))} selected={settings.interests} onChange={(interests) => set({ interests })} />
        </Field>
        <Segmented label={t('pace')} value={settings.pace} onChange={(pace) => set({ pace })} options={PACES.map((p) => ({ value: p, title: t(p) }))} />
        <Segmented label={t('transport')} value={settings.transport} onChange={(transport) => set({ transport })} options={TRANSPORTS.map((m) => ({ value: m, title: t(m) }))} />
        <Stepper label={t('dayStart')} value={settings.dayStart} text={`${settings.dayStart}:00`} onChange={(v) => set({ dayStart: clamp(v, 0, 23) })} />
        <Stepper label={t('dayEnd')} value={settings.dayEnd} text={`${settings.dayEnd}:00`} onChange={(v) => set({ dayEnd: clamp(v, 1, 24) })} />
      </Card>

      {stops.map((s, i) => (
        <Card key={`${s.lat},${s.lon}`}>
          {stops.length > 1 && <Title>{s.name}</Title>}
          {stops.length > 1 && (
            <Stepper
              label={t('daysHere')}
              value={s.days ?? 0}
              text={s.days === null ? t('auto') : undefined}
              onChange={(v) => setStop(i, { days: v < 1 ? null : Math.min(v, 60) })}
            />
          )}
          {s.lodging ? (
            <Row>
              <Txt grow>🏨 {s.lodging.name}</Txt>
              <Button kind="bare" title="✕" label={`${t('remove')}: ${s.lodging.name}`} onPress={() => setStop(i, { lodging: null })} />
            </Row>
          ) : !lodging.includes(`${s.lat},${s.lon}`) ? (
            <Button title={t('addLodging')} onPress={() => setLodging([...lodging, `${s.lat},${s.lon}`])} />
          ) : (
            <>
              <Txt variant="muted">{t('lodging')}</Txt>
              <CitySearch
                placeholder={t('searchAddress')}
                cities={false}
                near={s}
                onPick={(h) => setStop(i, { lodging: { name: h.name, lat: h.lat, lon: h.lon } })}
              />
            </>
          )}
        </Card>
      ))}
    </>
  );
}
