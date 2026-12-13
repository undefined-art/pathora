import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { search } from '@data/api';
import type { SearchHit } from '@data/api';
import type { Stop } from '@domain/types.ts';
import { useT } from '@i18n';
import { Button, Input, Txt, WithAction } from '@ui';

export function CitySearch({ placeholder, cities, near, onPick }: { placeholder: string; cities: boolean; near?: Stop; onPick: (h: SearchHit) => void }) {
  const { t, lang } = useT();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async () => {
    if (!query.trim()) return;
    setBusy(true);
    setError('');
    try {
      setHits(await search(query.trim(), lang, cities, near));
    } catch (e) {
      setError(`${t('error')}: ${e instanceof Error ? e.message : e}`);
    }
    setBusy(false);
  };
  return (
    <>
      <WithAction action={<Button title={t('search')} onPress={run} disabled={busy} />}>
        <Input placeholder={placeholder} value={query} onChangeText={setQuery} onSubmitEditing={run} returnKeyType="search" autoCorrect={false} />
      </WithAction>
      {busy && <ActivityIndicator />}
      {!!error && <Txt variant="error">{error}</Txt>}
      {hits?.length === 0 && <Txt variant="muted">{t('noResults')}</Txt>}
      {hits?.map((h, i) => (
        <Button
          key={i}
          kind="row"
          title={`${h.name} — ${h.detail}`}
          onPress={() => {
            onPick(h);
            setHits(null);
            setQuery('');
          }}
        />
      ))}
    </>
  );
}
