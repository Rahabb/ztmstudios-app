import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import RootLayout from '@/app/_layout';
import TabsLayout from '@/app/(tabs)/_layout';
import Home from '@/app/(tabs)/index';
import Orders from '@/app/(tabs)/orders';
import Grow from '@/app/(tabs)/grow';
import Inbox from '@/app/(tabs)/inbox';
import Account from '@/app/(tabs)/account';

test('opens on Home with five labelled tabs', async () => {
  await renderRouter({ _layout: RootLayout, '(tabs)/_layout': TabsLayout, '(tabs)/index': Home, '(tabs)/orders': Orders, '(tabs)/grow': Grow, '(tabs)/inbox': Inbox, '(tabs)/account': Account }, { initialUrl: '/' });
  for (const t of ['Home', 'Orders', 'Grow', 'Inbox', 'Account']) expect(await screen.findByTestId(`tab-${t}`)).toBeTruthy();
  await fireEvent.press(screen.getByTestId('tab-Orders'));
  expect(await screen.findAllByText('Orders')).toHaveLength(2);
});
