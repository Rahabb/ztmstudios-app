import { createElement } from 'react';
import { View } from 'react-native';

import { Text } from '@/components/text';
import { colors } from '@/theme';
import { iso } from '@/utils/format';

export function DateField({ label, value, onChange, min }: { label: string; value: string; onChange: (v: string) => void; min: Date }) {
  return (
    <View style={{ gap: 8 }}>
      <Text variant="label">{label}</Text>
      {createElement('input', {
        type: 'date',
        'data-testid': 'date-field',
        'aria-label': label,
        min: iso(min),
        value,
        onChange: (e: { target: { value: string } }) => onChange(e.target.value),
        style: { border: '2px solid transparent', borderRadius: 12, background: colors.fill, padding: '14px 16px', fontSize: 17, color: colors.ink, fontFamily: 'inherit', outline: 'none' },
      })}
    </View>
  );
}
