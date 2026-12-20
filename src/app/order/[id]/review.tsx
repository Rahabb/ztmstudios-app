import { useLocalSearchParams } from 'expo-router';

import { Review } from '@/screens/review';

export default function ReviewRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Review id={id} />;
}
