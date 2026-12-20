/**
 * The behaviours from the prototype's flow-test.js, ported to the real app.
 * Prototype-only controls (Play next update, Why this design, Start the demo over) and the
 * phase 2 Grow flows are left out; the ZTM side moves orders forward through `advance`.
 */
import { router } from 'expo-router';

import { advance, placeOrder } from '@/store/actions';
import { getState, rehydrateForTest, resetStore } from '@/store/store';
import { act, boot, byId, disabled, press, pressText, screen, seen, sleep, type, waitFor } from '@/testing/helpers';

jest.setTimeout(30000);
beforeEach(() => resetStore());

test('opens on Home with no sign-in wall, and every tab works as a guest', async () => {
  await boot();
  expect(await seen('Your listing, on film. Ordered in two minutes.')).toBe(true);
  expect(getState().signedIn).toBe(false);
  for (const id of ['listing', 'build', 'market']) expect(await byId(`film-card-${id}`)).toBeTruthy();
  expect(await byId('sample-card')).toBeTruthy();
  for (const t of ['Home', 'Orders', 'Grow', 'Inbox', 'Account']) expect(await byId(`tab-${t}`)).toBeTruthy();

  await press('tab-Orders');
  expect(await seen('No orders yet')).toBe(true);
  await press('tab-Inbox');
  expect(await seen('No messages yet')).toBe(true);
  await press('tab-Grow');
  expect(await seen('Post your films without leaving the app')).toBe(true);
  await press('tab-Account');
  expect(await seen('Sign in when you are ready')).toBe(true);
  expect(screen.queryByText('Start the demo over')).toBeNull();
  expect(screen.queryByText('Why this design')).toBeNull();
});

test('film page from a category, and its sample reel plays', async () => {
  await boot();
  await pressText('New builds');
  expect(await seen('Build story')).toBe(true);
  await press('watch-film');
  expect(await seen('Sample')).toBe(true);
  await sleep(2100);
  expect(await seen('0:02')).toBe(true);
});

test('sample order as a guest: review, ask for a change, new draft, approve, save', async () => {
  await boot();
  await press('sample-card');
  expect(await seen('Your draft is ready')).toBe(true);
  await press('review');
  await press('player-play');
  await sleep(1200);
  await press('ask-change');
  expect(await seen(/Pinned at 0:0/)).toBe(true);
  await pressText('Different music');
  await press('send-change');
  await waitFor(() => expect(getState().sample?.stage).toBe('revisions'));
  expect(await seen('Making your changes')).toBe(true);
  expect(getState().sample?.msgs[0].t).toMatch(/^Change at 0:0\d: Different music$/);

  await sleep(3200);
  expect(getState().sample?.stage).toBe('draft');
  expect(getState().sample?.draftNo).toBe(2);
  await press('banner');
  expect(await seen('Draft 2')).toBe(true);

  await press('approve');
  await sleep(900);
  expect(getState().sample?.stage).toBe('delivered');
  expect(await seen('Your film is ready')).toBe(true);
  await press('save-v');
  await sleep(1300);
  expect(getState().sample?.files.v).toBe(true);
  expect(await seen('Saved to your phone')).toBe(true);
  await press('replay');
  expect(await seen('Final film')).toBe(true);
});

test('order as a guest: 4 steps, save and resume, edit, sign in only at Send', async () => {
  await boot();
  await press('search');
  expect(await seen('Where is the listing?')).toBe(true);
  expect(await disabled('o1-next')).toBe(true);
  await type('addr', 'mar');
  expect(screen.getAllByTestId('sug')).toHaveLength(1);
  await press('sug');
  await pressText('Condo');
  expect(await disabled('o1-next')).toBe(false);

  await press('save-exit');
  expect(getState().draft?.addr).toBe('41 Marlowe Park Drive, Oakville');
  expect(await seen('Finish your order')).toBe(true);
  await press('draft-card');
  expect(await seen('Where is the listing?')).toBe(true);

  await press('o1-next');
  expect(await seen('Add your photos')).toBe(true);
  await press('sample-photos');
  expect(getState().draft?.photoCount).toBe(3);
  expect(await seen('3 photos added')).toBe(true);
  await press('o2-next');
  await press('opt-market');
  expect(getState().draft?.pkg).toBe('market');
  await press('o3-next');
  expect(await seen('When do you need it?')).toBe(true);
  await pressText('Pick a date');
  expect(await seen('Needed by')).toBe(true);
  await pressText('No rush');
  await type('notes', 'Terrace view');

  await press('edit-film');
  expect(await seen('Choose your film')).toBe(true);
  await press('opt-listing');
  await press('o3-next');

  await press('send-order');
  expect(await seen('Where should we send your price?')).toBe(true);
  expect(await disabled('code-btn')).toBe(true);
  await type('email', 'agent@brokerage.com');
  expect(await disabled('code-btn')).toBe(false);
  await press('code-btn');
  expect(await seen('Enter the 6-digit code')).toBe(true);
  await type('otp', '123456');
  await waitFor(() => expect(getState().orders).toHaveLength(1));
  expect(getState().signedIn).toBe(true);
  const o = getState().orders[0];
  expect(o).toMatchObject({ addr: '41 Marlowe Park Drive, Oakville', type: 'Condo', pkg: 'listing', due: 'none', notes: 'Terrace view', photoCount: 3, stage: 'received' });
  expect(getState().draft).toBeNull();
  expect(await seen('Order sent')).toBe(true);
  await press('track-new');
  expect(await seen('Order received')).toBe(true);
});

/** A signed-in client with one order. */
async function signedInWithOrder() {
  resetStore({ ...getState(), signedIn: true, email: 'agent@brokerage.com', draft: { addr: '41 Marlowe Park Drive, Oakville', addrPicked: true, type: 'Condo', photos: [], photoCount: 0, plan: '', logo: null, pkg: 'listing', due: 'none', dueDate: '', notes: '', step: 'when' } });
  return placeOrder()!;
}

test('tracking through each status, approve from Home, download, chat and inbox', async () => {
  const id = await signedInWithOrder();
  await boot(`/order/${id}`);
  expect(await seen('Order received')).toBe(true);
  expect(await seen('On its way')).toBe(true);

  await act(async () => { advance(id); });
  expect(await seen('Waiting for payment')).toBe(true);
  await act(async () => { advance(id); });
  expect(await seen('Making your film')).toBe(true);
  expect(await seen('Paid')).toBe(true);
  await act(async () => { advance(id); });
  expect(await seen('Your draft is ready')).toBe(true);

  await act(async () => { router.navigate('/'); });
  expect(await byId('watch-approve')).toBeTruthy();
  expect(await byId('dot-Orders')).toBeTruthy();
  await press('watch-approve');
  await press('approve');
  await sleep(900);
  expect(getState().orders[0].stage).toBe('delivered');
  await press('save-w');
  await sleep(1300);
  expect(getState().orders[0].files.w).toBe(true);

  await act(async () => { router.push({ pathname: '/order/[id]/chat', params: { id } }); });
  await type('msg', 'Thanks!');
  await press('send-msg');
  expect(await seen('Thanks!')).toBe(true);
  expect(getState().orders[0].msgs).toHaveLength(1);

  await act(async () => { router.navigate('/inbox'); });
  expect(await byId(`inbox-row-${id}`)).toBeTruthy();
  expect(await seen('You: Thanks!')).toBe(true);
  await act(async () => { router.navigate('/orders'); });
  expect(await seen('Delivered')).toBe(true);
});

test('account: name, notifications, persistence, sign out and back in, delete', async () => {
  await signedInWithOrder();
  await boot('/account');
  await type('name', 'Rae Holt');
  expect(getState().name).toBe('Rae Holt');
  expect((await byId('who-name')).props.children).toBe('Rae Holt');
  await press('name'); // focus does nothing harmful
  const sw = await screen.findByLabelText('Order updates on my phone', { exact: false });
  expect(sw).toBeTruthy();

  await act(async () => { await rehydrateForTest(); });
  expect(getState()).toMatchObject({ signedIn: true, name: 'Rae Holt' });
  expect(getState().orders).toHaveLength(1);

  await pressText('Sign out');
  expect(getState().signedIn).toBe(false);
  await act(async () => { router.navigate('/account'); });
  await press('signin');
  await type('email', 'agent@brokerage.com');
  await press('code-btn');
  await type('otp', '123456');
  await waitFor(() => expect(getState().signedIn).toBe(true));

  await act(async () => { router.navigate('/account'); });
  await pressText('Delete account');
  await press('do-delete');
  expect(getState().signedIn).toBe(false);
  expect(getState().orders).toHaveLength(0);
});
