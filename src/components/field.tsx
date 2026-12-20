import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, font, radius } from '@/theme';

type Props = TextInputProps & { label?: string; hideLabel?: boolean; icon?: IconName };

export function Field({ label, hideLabel, icon, style, multiline, ...rest }: Props) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={styles.field}>
      {label && !hideLabel ? <Text variant="label">{label}</Text> : null}
      <View>
        {icon ? (
          <View style={styles.icon} pointerEvents="none">
            <Icon name={icon} size={22} color={colors.ink2} />
          </View>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.ink3}
          multiline={multiline}
          {...rest}
          onFocus={(e) => { setFocus(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocus(false); rest.onBlur?.(e); }}
          style={[styles.in, focus && styles.focus, icon && styles.withIcon, multiline && styles.multi, style]}
        />
      </View>
    </View>
  );
}

export const inputStyle = { borderWidth: 2, borderColor: 'transparent', borderRadius: radius.field, backgroundColor: colors.fill, paddingVertical: 14, paddingHorizontal: 16, fontSize: 17, color: colors.ink, fontFamily: font.family } as const;

const styles = StyleSheet.create({
  field: { gap: 8 },
  in: inputStyle,
  focus: { borderColor: colors.ink, backgroundColor: colors.white },
  withIcon: { paddingLeft: 46 },
  multi: { minHeight: 96, textAlignVertical: 'top', lineHeight: 23 },
  icon: { position: 'absolute', left: 14, top: 0, bottom: 0, justifyContent: 'center', zIndex: 1 },
});
