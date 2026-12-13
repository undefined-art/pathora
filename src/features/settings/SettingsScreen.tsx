import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Appearance } from 'react-native';
import { loadDefaults, loadTheme, saveDefaults, saveTheme } from '@data/preferences';
import type { ThemeChoice } from '@data/preferences';
import { CATEGORIES, LANGS, PACES, TRANSPORTS } from '@domain/types.ts';
import type { Settings } from '@domain/types.ts';
import { useT } from '@i18n';
import { Card, ChipGroup, Field, Screen, Segmented, Stepper, Title, Txt } from '@ui';

const NAMES = { en: 'English', de: 'Deutsch', pl: 'Polski', da: 'Dansk' };

export default function SettingsScreen() {
  const { t, lang, setLang } = useT();
  const [theme, setTheme] = useState<ThemeChoice>('auto');
  const [defaults, setDefaults] = useState<Settings | null>(null);
  const report = (e: unknown) => Alert.alert(t('error'), String(e));

  useEffect(() => {
    loadTheme().then(setTheme, report);
    loadDefaults().then(setDefaults, report);
  }, []);

  const pickTheme = (next: ThemeChoice) => {
    setTheme(next);
    Appearance.setColorScheme(next);
    saveTheme(next).catch(report);
  };
  const change = (patch: Partial<Settings>) => {
    const next = { ...defaults!, ...patch };
    setDefaults(next);
    saveDefaults(next).catch(report);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: t('appSettings') }} />

      <Title>{t('appearance')}</Title>
      <Card>
        <Segmented
          label={t('theme')}
          value={theme}
          onChange={pickTheme}
          options={[
            { value: 'auto', title: t('themeSystem') },
            { value: 'light', title: t('themeLight') },
            { value: 'dark', title: t('themeDark') },
          ]}
        />
        <Segmented label={t('language')} value={lang} onChange={setLang} options={LANGS.map((l) => ({ value: l, title: NAMES[l] }))} />
      </Card>

      {defaults && (
        <>
          <Title>{t('defaults')}</Title>
          <Card>
            <Segmented label={t('pace')} value={defaults.pace} onChange={(pace) => change({ pace })} options={PACES.map((p) => ({ value: p, title: t(p) }))} />
            <Segmented
              label={t('transport')}
              value={defaults.transport}
              onChange={(transport) => change({ transport })}
              options={TRANSPORTS.map((m) => ({ value: m, title: t(m) }))}
            />
            <Stepper
              label={t('dayStart')}
              value={defaults.dayStart}
              text={`${defaults.dayStart}:00`}
              onChange={(v) => change({ dayStart: Math.min(Math.max(v, 0), defaults.dayEnd - 1) })}
            />
            <Stepper
              label={t('dayEnd')}
              value={defaults.dayEnd}
              text={`${defaults.dayEnd}:00`}
              onChange={(v) => change({ dayEnd: Math.max(Math.min(v, 24), defaults.dayStart + 1) })}
            />
            <Field label={t('interests')}>
              <ChipGroup
                options={CATEGORIES.map((c) => ({ value: c, title: t(c) }))}
                selected={defaults.interests}
                onChange={(interests) => change({ interests })}
              />
            </Field>
          </Card>
          <Txt variant="muted">{t('defaultsHint')}</Txt>
        </>
      )}

      <Title>{t('about')}</Title>
      <Card>
        <Txt variant="muted">{t('privacy')}</Txt>
        <Txt variant="muted">{t('sources')}</Txt>
        <Txt variant="muted">Pathora {Constants.expoConfig?.version}</Txt>
      </Card>
    </Screen>
  );
}
