import { resetStore } from '@/store/store';
import { boot, screen } from '@/testing/helpers';

test('boots the router from the app folder', async () => {
  resetStore();
  await boot();
  expect(await screen.findByText('Your listing, on film. Ordered in two minutes.')).toBeTruthy();
});
