import { clock, dayDate } from '@domain/format.ts';
import { schedule } from '@domain/schedule.ts';
import type { Day, Trip } from '@domain/types.ts';
import { useT } from '@i18n';
import { Card, Title, Txt } from '@ui';
import { VisitRow } from '@features/plan/VisitRow';

type Props = {
  trip: Trip;
  tripId: number;
  index: number;
  open: string;
  setOpen: (key: string) => void;
  update: (trip: Trip) => void;
};

export function DayCard({ trip, tripId, index, open, setOpen, update }: Props) {
  const { t, lang } = useT();
  const day = trip.days[index];
  const stop = trip.stops[day.stop];
  const { slots, transfer, end } = schedule(trip, index);

  const setDays = (days: Day[]) => update({ ...trip, days });
  const editVisits = (change: (v: Day['visits']) => Day['visits']) =>
    setDays(trip.days.map((d, i) => (i === index ? { ...d, visits: change([...d.visits]) } : d)));
  const swap = (at: number, by: number) =>
    editVisits((v) => {
      [v[at], v[at + by]] = [v[at + by], v[at]];
      return v;
    });
  const moveToDay = (to: number, placeId: string) =>
    setDays(
      trip.days.map((d, i) => {
        if (i === index) return { ...d, visits: d.visits.filter((v) => v.placeId !== placeId) };
        // pin it or rebuild moves it back
        if (i === to) return { ...d, visits: [...d.visits, { placeId, pinned: true }] };
        return d;
      }),
    );
  const exclude = (placeId: string) =>
    update({
      ...trip,
      excluded: [...trip.excluded, placeId],
      must: trip.must.filter((x) => x !== placeId),
      days: trip.days.map((d, i) => (i === index ? { ...d, visits: d.visits.filter((v) => v.placeId !== placeId) } : d)),
    });

  return (
    <Card>
      <Title>{[`${t('day')} ${index + 1}`, dayDate(trip.settings.startDate, index, lang), stop.name].filter(Boolean).join(' · ')}</Title>
      {transfer > 0 && (
        <Txt variant="muted">
          🚆 {t('transfer')}: ~{(transfer / 60).toFixed(1)} h
        </Txt>
      )}
      {!slots.length && <Txt variant="muted">{t(stop.places.length ? 'emptyDay' : 'noPlaces')}</Txt>}
      {slots.map((slot, n) => {
        const placeId = slot.place.id;
        const at = day.visits.findIndex((v) => v.placeId === placeId);
        const pinned = day.visits[at].pinned;
        const key = `${index}:${placeId}`;
        return (
          <VisitRow
            key={placeId}
            slot={slot}
            tripId={tripId}
            pinned={pinned}
            expanded={open === key}
            onToggle={() => setOpen(open === key ? '' : key)}
            onUp={n === 0 ? undefined : () => swap(at, -1)}
            onDown={at === day.visits.length - 1 ? undefined : () => swap(at, 1)}
            onPin={() => editVisits((v) => v.map((x, j) => (j === at ? { ...x, pinned: !pinned } : x)))}
            onPrevDay={trip.days[index - 1]?.stop === day.stop ? () => moveToDay(index - 1, placeId) : undefined}
            onNextDay={trip.days[index + 1]?.stop === day.stop ? () => moveToDay(index + 1, placeId) : undefined}
            onExclude={() => exclude(placeId)}
          />
        );
      })}
      {slots.length > 0 && end > trip.settings.dayEnd * 60 && <Txt variant="error">⚠ → {clock(end)}</Txt>}
    </Card>
  );
}
