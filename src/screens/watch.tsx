import { View } from 'react-native';

import { FilmPlayer } from '@/components/film-player';
import { scene } from '@/components/pic';
import { NavHeader, Screen } from '@/components/screen';
import { FILM_PICS, pkg } from '@/data/catalog';
import { capFor } from '@/utils/caption';

/** A sample reel for one film type. */
export function Watch({ id }: { id: string }) {
  const k = pkg(id);
  const c = capFor({ addr: '12 Wrenfield Lane, Oakville', type: 'Estate' }, k.id);
  return (
    <Screen dark>
      <NavHeader title={k.name} sub="Sample" dark />
      <View style={{ flex: 1, padding: 20, paddingTop: 10, paddingBottom: 30 }}>
        <FilmPlayer slides={FILM_PICS[k.id].map(scene)} eyebrow={c.ey} title={c.st} autoplay />
      </View>
    </Screen>
  );
}
