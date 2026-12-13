import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { saveTrip } from '@data/db';
import { MAX_IMPORT_BYTES, parseTrip } from '@domain/exchange/file.ts';

export async function importTrip(): Promise<boolean> {
  const picked = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (picked.canceled) return false;
  const file = new File(picked.assets[0].uri);
  try {
    if (file.size > MAX_IMPORT_BYTES) throw new Error('too large');
    await saveTrip(parseTrip(await file.text()));
  } finally {
    file.delete();
  }
  return true;
}
