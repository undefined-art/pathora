import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Appearance } from 'react-native';
import type { Lang } from '@domain/types.ts';
import { getValue, setValue } from '@data/db';
import { loadTheme } from '@data/preferences';
import { LangContext, deviceLang, isLang } from '@i18n';
import { Button, Fill, Txt, useTheme } from '@ui';

export default function Layout() {
  const [lang, setLangState] = useState<Lang | null>(null);
  const [error, setError] = useState('');
  const { dark, color } = useTheme();

  const start = () => {
    setError('');
    Promise.all([getValue('lang'), loadTheme()]).then(
      ([v, scheme]) => {
        Appearance.setColorScheme(scheme);
        setLangState(isLang(v) ? v : deviceLang());
      },
      (e) => setError(String(e)),
    );
  };
  useEffect(start, []);

  if (!lang) {
    return (
      <Fill center>
        {error ? (
          <>
            <Txt variant="error">{error}</Txt>
            <Button title="↻" label="Retry" onPress={start} />
          </>
        ) : (
          <ActivityIndicator />
        )}
      </Fill>
    );
  }
  const setLang = (l: Lang) => {
    setLangState(l);
    setValue('lang', l).catch((e) => console.warn(e));
  };
  const base = dark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, primary: color.accent, background: color.bg, card: color.bg, text: color.text, border: color.line } };
  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <ThemeProvider value={theme}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ statusBarStyle: dark ? 'light' : 'dark', headerTintColor: color.text, headerBackButtonDisplayMode: 'minimal' }} />
      </ThemeProvider>
    </LangContext.Provider>
  );
}
