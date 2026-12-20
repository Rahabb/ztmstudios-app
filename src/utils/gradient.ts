import { Platform, type ViewStyle } from 'react-native';

/** A CSS linear-gradient as a view background, on native and web. */
export function gradient(css: string): ViewStyle {
  return (Platform.OS === 'web' ? { backgroundImage: css } : { experimental_backgroundImage: css }) as ViewStyle;
}
