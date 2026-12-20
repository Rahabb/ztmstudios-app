import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { FilmPlayer } from '@/components/film-player';
import { NavHeader, Screen } from '@/components/screen';
import { findOrder } from '@/store/actions';
import { useStore } from '@/store/store';
import { capFor } from '@/utils/caption';
import { short } from '@/utils/format';

export function Replay({ id }: { id: string }) {
  const o = useStore((s) => findOrder(s, id));
  if (!o) return <Redirect href="/" />;
  const c = capFor(o, o.pkg);
  return (
    <Screen dark>
      <NavHeader title={short(o.addr)} sub="Final film" dark />
      <View style={{ flex: 1, padding: 20, paddingTop: 10, paddingBottom: 30 }}>
        <FilmPlayer url={o.finalUrls?.v} slides={o.photos} eyebrow={c.ey} title={c.st} autoplay />
      </View>
    </Screen>
  );
}
