import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform } from 'react-native';
import { useT } from '@i18n';
import { Button, Row, Txt, useTheme } from '@ui';

const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function DateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t, lang } = useT();
  const { color, dark } = useTheme();
  const [open, setOpen] = useState(false);
  const date = value ? new Date(`${value}T00:00:00`) : new Date();
  return (
    <>
      <Row between>
        <Txt>{t('startDate')}</Txt>
        <Row>
          <Button
            title={value ? date.toLocaleDateString(lang, { dateStyle: 'medium' }) : t('notSet')}
            label={`${t('startDate')}: ${value ? date.toLocaleDateString(lang, { dateStyle: 'long' }) : t('notSet')}`}
            onPress={() => {
              // ios doesn't fire onChange for today
              if (!value && Platform.OS === 'ios') onChange(toIso(date));
              setOpen(!open);
            }}
          />
          {!!value && (
            <Button
              kind="bare"
              title="✕"
              label={`${t('remove')}: ${t('startDate')}`}
              onPress={() => {
                setOpen(false);
                onChange('');
              }}
            />
          )}
        </Row>
      </Row>
      {open && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          presentation="dialog"
          locale={lang}
          themeVariant={dark ? 'dark' : 'light'}
          accentColor={color.accent}
          onValueChange={(_, d) => {
            setOpen(false);
            onChange(toIso(d));
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
    </>
  );
}
