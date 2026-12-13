import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert, Share } from 'react-native';
import { exportTrip } from '@domain/exchange/file.ts';
import { toGpx } from '@domain/exchange/gpx.ts';
import { toText } from '@domain/exchange/text.ts';
import type { Trip } from '@domain/types.ts';
import { useT } from '@i18n';
import { Button, Card, Txt } from '@ui';

export function SharePanel({ trip }: { trip: Trip }) {
  const { t, lang } = useT();

  const shareFile = async (extension: 'json' | 'gpx', content: string, mimeType: string) => {
    try {
      const safe = trip.name.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40) || 'trip';
      const file = new File(Paths.cache, `${safe}.pathora.${extension}`);
      if (file.exists) file.delete();
      file.create();
      file.write(content);
      await Sharing.shareAsync(file.uri, { mimeType });
    } catch (e) {
      Alert.alert(t('error'), String(e));
    }
  };

  return (
    <Card>
      <Txt variant="muted">{t('plainWarning')}</Txt>
      <Button title={t('shareText')} onPress={() => Share.share({ message: toText(trip, lang, t('day')) }).catch((e) => Alert.alert(t('error'), String(e)))} />
      <Button title={t('shareFile')} onPress={() => shareFile('json', exportTrip(trip), 'application/json')} />
      <Button title={t('shareGpx')} onPress={() => shareFile('gpx', toGpx(trip, lang, t('day')), 'application/gpx+xml')} />
    </Card>
  );
}
