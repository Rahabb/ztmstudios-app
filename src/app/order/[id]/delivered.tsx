import { useLocalSearchParams } from 'expo-router';

import { Delivered } from '@/screens/delivered';

export default function DeliveredRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Delivered id={id} />;
}
