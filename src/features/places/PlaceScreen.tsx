import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking } from 'react-native';
import { imagePage, imageUrl } from '@data/api';
import { placeName } from '@domain/types.ts';
import { useTrip } from '@hooks/useTrip';
import { useT } from '@i18n';
import { Link, Loading, Photo, Screen, Title, Txt } from '@ui';
import { credit, describe } from '@features/places/details';

export default function PlaceScreen() {
  const { t, lang } = useT();
  const params = useLocalSearchParams<{ id: string; place: string }>();
  const [trip] = useTrip(Number(params.id));
  const place = trip?.stops.flatMap((s) => s.places).find((p) => p.id === params.place);
  const [text, setText] = useState<string | null>(null);
  const [author, setAuthor] = useState('');

  useEffect(() => {
    if (place) describe(place, lang).then(setText, () => setText(''));
  }, [place?.id, lang]);
  useEffect(() => {
    if (place?.image) credit(place.image).then(setAuthor, () => setAuthor(''));
  }, [place?.image]);

  if (!place) return <Loading />;
  return (
    <Screen>
      <Stack.Screen options={{ title: placeName(place, lang) }} />
      {place.image && (
        <>
          <Photo uri={imageUrl(place.image)} label={placeName(place, lang)} />
          <Link onPress={() => Linking.openURL(imagePage(place.image!))}>
            {t('photo')}: {[author, 'Wikimedia Commons'].filter(Boolean).join(' · ')}
          </Link>
        </>
      )}
      <Title>{placeName(place, lang)}</Title>
      <Txt variant="muted">{t(place.category)}</Txt>
      {text === null ? <ActivityIndicator /> : <Txt>{text || t('noDescription')}</Txt>}
      <Txt variant="muted">{t('sources')}</Txt>
    </Screen>
  );
}
