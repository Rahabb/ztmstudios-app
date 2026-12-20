import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { ART } from '@/data/art.generated';
import type { ArtId } from '@/data/art-types';
import type { Pic as PicT } from '@/store/types';
import { colors } from '@/theme';

/** Fills its box with a picture, cropped to cover. */
export function Pic({ pic, style }: { pic: PicT; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.box, style]}>{pic.k === 'img' ? <Image source={{ uri: pic.uri }} style={StyleSheet.absoluteFill} contentFit="cover" /> : <Scene id={pic.id} />}</View>;
}

export function Scene({ id }: { id: ArtId }) {
  const a = ART[id] ?? ART.listing;
  if (a.kind === 'img') return <Image source={a.src} style={StyleSheet.absoluteFill} contentFit="cover" />;
  return <SvgXml xml={a.xml} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill} />;
}

export const scene = (id: ArtId): PicT => ({ k: 'scene', id });

const styles = StyleSheet.create({ box: { overflow: 'hidden', backgroundColor: colors.fill } });
