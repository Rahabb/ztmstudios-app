import { useLocalSearchParams } from 'expo-router';

import { Watch } from '@/screens/watch';

export default function WatchRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Watch id={id} />;
}
