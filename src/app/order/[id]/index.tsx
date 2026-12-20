import { useLocalSearchParams } from 'expo-router';

import { Order } from '@/screens/order';

export default function OrderRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Order id={id} />;
}
