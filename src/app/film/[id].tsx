import { useLocalSearchParams } from 'expo-router';

import { Film } from '@/screens/film';

export default function FilmRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Film id={id} />;
}
