import { useLocalSearchParams } from 'expo-router';

import { Chat } from '@/screens/chat';

export default function ChatRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Chat id={id} />;
}
