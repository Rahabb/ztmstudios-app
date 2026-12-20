import { router, type Href } from 'expo-router';

import { getState } from '@/store/store';
import { placeOrder, startDraft } from '@/store/actions';
import type { DraftStep } from '@/store/types';
import type { PkgId } from '@/data/catalog';

export const STEP_ROUTES: Record<DraftStep, Href> = { address: '/new/address', photos: '/new/photos', film: '/new/film', when: '/new/when' };
export const STEP_ORDER: DraftStep[] = ['address', 'photos', 'film', 'when'];

/** Start a new order (or keep the one in progress) and open step 1. */
export function startOrder(pkgId?: PkgId) {
  startDraft(pkgId);
  router.push(STEP_ROUTES.address);
}

/** Open the saved order at the step the client left it. */
export function resumeOrder() {
  const d = getState().draft;
  router.push(STEP_ROUTES[d?.step ?? 'address']);
}

/** Back from a step goes to the step before it, even after a resume. */
export function stepBack(step: DraftStep) {
  const i = STEP_ORDER.indexOf(step);
  if (i <= 0) router.dismissTo('/');
  else router.dismissTo(STEP_ROUTES[STEP_ORDER[i - 1]]);
}

/** Place the order and show the "Order sent" screen with Home under it. */
export function finishOrder() {
  const id = placeOrder();
  if (!id) return;
  router.dismissAll();
  router.push({ pathname: '/sent/[id]', params: { id } });
}
