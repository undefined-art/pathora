import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { score } from '@domain/days.ts';
import { generatePlan } from '@domain/planner.ts';
import { placeName } from '@domain/types.ts';
import { useTrip } from '@hooks/useTrip';
import { useT } from '@i18n';
import { Button, Card, Chip, Fill, Footer, Item, Loading, Row, SectionScreen, Txt, useConfirm } from '@ui';

export default function PlacesScreen() {
  const { t, lang } = useT();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [trip, update] = useTrip(id);
  const [changed, setChanged] = useState(false);
  const confirm = useConfirm();
  if (!trip) return <Loading />;

  const planned = new Set(trip.days.flatMap((d) => d.visits.map((v) => v.placeId)));
  const choose = (patch: { must: string[]; excluded: string[] }) => {
    setChanged(true);
    update({ ...trip, ...patch });
  };
  const without = (list: string[], x: string) => list.filter((y) => y !== x);
  const sections = trip.stops.map((s) => ({
    title: s.name,
    data: [...s.places].sort((a, b) => score(b, trip.settings.interests) - score(a, trip.settings.interests)),
  }));

  return (
    <Fill>
      <Stack.Screen options={{ title: t('places') }} />
      <SectionScreen
        sections={sections}
        keyExtractor={(p, i) => `${p.id}-${i}`}
        header={<Txt variant="muted">{t('placesHint')}</Txt>}
        renderItem={({ item: p }) => {
          const must = trip.must.includes(p.id);
          const excluded = trip.excluded.includes(p.id);
          return (
            <Card>
              <Item
                title={`${planned.has(p.id) ? '✓ ' : ''}${placeName(p, lang)}`}
                subtitle={t(p.category)}
                onPress={() => router.push({ pathname: '/place', params: { id, place: p.id } })}
              />
              <Row>
                <Chip
                  title={t('must')}
                  on={must}
                  onPress={() => choose({ must: must ? without(trip.must, p.id) : [...trip.must, p.id], excluded: without(trip.excluded, p.id) })}
                />
                <Chip
                  title={t('exclude')}
                  on={excluded}
                  onPress={() => choose({ excluded: excluded ? without(trip.excluded, p.id) : [...trip.excluded, p.id], must: without(trip.must, p.id) })}
                />
              </Row>
            </Card>
          );
        }}
      />
      {changed && (
        <Footer>
          <Txt variant="muted">{t('addedHint')}</Txt>
          <Button
            kind="primary"
            title={t('rebuild')}
            onPress={() =>
              confirm(t('rebuildConfirm'), t('rebuild'), () => {
                update({ ...trip, days: generatePlan(trip) });
                router.back();
              })
            }
          />
        </Footer>
      )}
    </Fill>
  );
}
