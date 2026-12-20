import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/text';
import { colors } from '@/theme';

/** The lime NEW tag. Lime is only used here and on buttons inside black cards. */
export function NewTag() {
  return (
    <View style={styles.tag}>
      <Text style={styles.t}>NEW</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { paddingVertical: 2, paddingHorizontal: 7, borderRadius: 6, backgroundColor: colors.lime },
  t: { fontSize: 10, lineHeight: 14, fontWeight: '800', letterSpacing: 0.5, color: colors.ink },
});
