import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { inputStyle } from '@/components/field';
import { Text } from '@/components/text';
import { colors } from '@/theme';
import { fmtDue, iso } from '@/utils/format';

/** "Needed by" date. Value is an ISO date (YYYY-MM-DD). */
export function DateField({ label, value, onChange, min }: { label: string; value: string; onChange: (v: string) => void; min: Date }) {
  const [open, setOpen] = useState(Platform.OS === 'ios');
  const date = value ? new Date(value + 'T12:00:00') : min;
  return (
    <View style={{ gap: 8 }}>
      <Text variant="label">{label}</Text>
      {Platform.OS === 'ios' ? null : (
        <Pressable accessibilityRole="button" testID="date-field" onPress={() => setOpen(true)} style={inputStyle}>
          <Text style={{ fontSize: 17, color: value ? colors.ink : colors.ink3 }}>{value ? fmtDue(value + 'T12:00:00') : 'Choose a date'}</Text>
        </Pressable>
      )}
      {open ? (
        <DateTimePicker
          value={date}
          mode="date"
          minimumDate={min}
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          accentColor={colors.ink}
          onChange={(e, d) => {
            if (Platform.OS !== 'ios') setOpen(false);
            if (e.type === 'set' && d) onChange(iso(d));
            else if (Platform.OS === 'ios' && d) onChange(iso(d));
          }}
        />
      ) : null}
    </View>
  );
}
