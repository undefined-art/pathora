import { Alert } from 'react-native';
import { useT } from '@i18n';

export function useConfirm() {
  const { t } = useT();
  return (message: string, verb: string, action: () => void) =>
    Alert.alert(message, undefined, [
      { text: t('cancel'), style: 'cancel' },
      { text: verb, style: 'destructive', onPress: action },
    ]);
}
