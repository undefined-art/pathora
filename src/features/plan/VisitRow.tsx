import { router } from 'expo-router';
import { clock, duration } from '@domain/format.ts';
import { VISIT_MINUTES } from '@domain/schedule.ts';
import type { Slot } from '@domain/schedule.ts';
import { placeName } from '@domain/types.ts';
import { useT } from '@i18n';
import { Button, TimelineRow } from '@ui';

type Props = {
  slot: Slot;
  tripId: number;
  pinned: boolean;
  expanded: boolean;
  onToggle: () => void;
  onUp?: () => void;
  onDown?: () => void;
  onPin: () => void;
  onPrevDay?: () => void;
  onNextDay?: () => void;
  onExclude: () => void;
};

export function VisitRow({ slot, tripId, pinned, expanded, onToggle, onUp, onDown, onPin, onPrevDay, onNextDay, onExclude }: Props) {
  const { t, lang } = useT();
  const name = `${pinned ? '📌 ' : ''}${placeName(slot.place, lang)}`;
  const meta = `${t(slot.place.category)} · ${duration(VISIT_MINUTES[slot.place.category])}${slot.travel >= 1 ? ` · ${Math.round(slot.travel)} min ${t('travelTime')}` : ''}`;
  return (
    <TimelineRow time={clock(slot.start)} title={name} subtitle={meta} expanded={expanded} onToggle={onToggle}>
      <Button title="↑" label={t('up')} disabled={!onUp} onPress={() => onUp?.()} />
      <Button title="↓" label={t('down')} disabled={!onDown} onPress={() => onDown?.()} />
      <Button title={t(pinned ? 'unpin' : 'pin')} onPress={onPin} />
      {onPrevDay && <Button title={t('prevDay')} onPress={onPrevDay} />}
      {onNextDay && <Button title={t('nextDay')} onPress={onNextDay} />}
      <Button title={t('details')} onPress={() => router.push({ pathname: '/place', params: { id: tripId, place: slot.place.id } })} />
      <Button kind="danger" title={t('exclude')} onPress={onExclude} />
    </TimelineRow>
  );
}
