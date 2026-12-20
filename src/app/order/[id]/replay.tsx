import { useLocalSearchParams } from 'expo-router';

import { Replay } from '@/screens/replay';

export default function ReplayRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Replay id={id} />;
}
