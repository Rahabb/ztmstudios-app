import { useLocalSearchParams } from 'expo-router';

import { Sent } from '@/screens/sent';

export default function SentRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Sent id={id} />;
}
