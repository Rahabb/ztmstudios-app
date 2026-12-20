import { FILM_PICS, type PkgId, type Stage } from '@/data/catalog';
import { getState, setState, freshState } from './store';
import type { Change, Draft, DraftStep, Msg, Order, Pic, State } from './types';

const DAY = 864e5;
let seq = 0;
const uid = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;
const scenes = (id: PkgId): Pic[] => FILM_PICS[id].map((s) => ({ k: 'scene', id: s }));

export function makeSample(now = Date.now()): Order {
  return {
    id: 'sample', sample: true, addr: '12 Wrenfield Lane, Oakville', type: 'Estate', pkg: 'listing', due: 'none', dueDate: '', notes: '',
    photos: scenes('listing'), photoCount: 3, plan: '', logo: null, stage: 'draft', draftNo: 1, created: now - 4 * DAY,
    log: [{ s: 'received', t: now - 4 * DAY }, { s: 'production', t: now - 3 * DAY }, { s: 'draft', t: now }], msgs: [], changes: [], files: {},
  };
}

/** The sample order, created on first look. */
export function sampleOrder(): Order {
  const s = getState();
  if (s.sample) return s.sample;
  const o = makeSample();
  setState((x) => ({ ...x, sample: o }));
  return o;
}

export function findOrder(s: State, id: string): Order | null {
  if (id === 'sample') return s.sample ?? null;
  return s.orders.find((o) => o.id === id) ?? null;
}

function patchOrder(id: string, fn: (o: Order) => Order) {
  setState((s) => (id === 'sample' ? { ...s, sample: fn(s.sample ?? makeSample()) } : { ...s, orders: s.orders.map((o) => (o.id === id ? fn(o) : o)) }));
}

/* ----- order draft ----- */
export function newDraft(): Draft {
  return { addr: '', addrPicked: false, type: '', photos: [], photoCount: 0, plan: '', logo: null, pkg: '', due: 'none', dueDate: '', notes: '', step: 'address' };
}
export function startDraft(pkgId?: PkgId) {
  setState((s) => {
    const d = s.draft ?? newDraft();
    return { ...s, draft: { ...d, pkg: pkgId ?? d.pkg, step: 'address' } };
  });
}
export function updateDraft(p: Partial<Draft>) {
  setState((s) => ({ ...s, draft: { ...(s.draft ?? newDraft()), ...p } }));
}
export function setDraftStep(step: DraftStep) {
  updateDraft({ step });
}
export const addressReady = (d: Draft) => d.addr.trim().length >= 5 && !!d.type;

/** Turn the draft into an order. Needs a signed-in user. Returns the new order id. */
export function placeOrder(): string | null {
  const s = getState();
  const d = s.draft;
  if (!d || !s.signedIn) return null;
  const now = Date.now();
  const o: Order = {
    id: uid('o'), addr: d.addr.trim() || 'New order', type: d.type, pkg: (d.pkg || 'listing') as PkgId, due: d.due, dueDate: d.dueDate, notes: d.notes,
    photos: d.photos, photoCount: d.photoCount, plan: d.plan, planUri: d.planUri, logo: d.logo, stage: 'received', draftNo: 1, created: now, log: [{ s: 'received', t: now }], msgs: [], changes: [], files: {},
  };
  setState((x) => ({ ...x, orders: [...x.orders, o], draft: null }));
  return o.id;
}

/* ----- review, changes, delivery ----- */
export function approve(id: string) {
  patchOrder(id, (o) => ({ ...o, stage: 'delivered', log: [...o.log, { s: 'delivered', t: Date.now() }] }));
}

export function requestChange(id: string, change: Change) {
  const t = Date.now();
  const text = `Change at ${change.at}: ${[...change.picks, ...(change.note ? [change.note] : [])].join('. ')}`;
  patchOrder(id, (o) => ({ ...o, stage: 'revisions', changes: [...o.changes, change], msgs: [...o.msgs, { id: uid('m'), me: true, t: text, at: t }], log: [...o.log, { s: 'revisions', t }] }));
}

/** Move an order to its next stage. Used by the ZTM team, and by the sample order to show a new draft. */
export function advance(id: string): Stage | null {
  const o = findOrder(getState(), id);
  if (!o) return null;
  const next: Record<Stage, Stage | null> = { received: 'invoiced', invoiced: 'production', production: 'draft', revisions: 'draft', draft: null, delivered: null };
  const n = next[o.stage];
  if (!n) return null;
  const t = Date.now();
  patchOrder(id, (x) => ({ ...x, stage: n, draftNo: x.stage === 'revisions' ? x.draftNo + 1 : x.draftNo, log: n === 'invoiced' ? x.log : [...x.log, { s: n, t }] }));
  return n;
}

export function markSaved(id: string, k: 'v' | 'w') {
  patchOrder(id, (o) => ({ ...o, files: { ...o.files, [k]: true } }));
}

export function sendMessage(id: string, text: string): Msg | null {
  const v = text.trim();
  if (!v) return null;
  const m: Msg = { id: uid('m'), me: true, t: v, at: Date.now() };
  patchOrder(id, (o) => ({ ...o, msgs: [...o.msgs, m] }));
  return m;
}

/* ----- account ----- */
export function setProfile(p: Partial<Pick<State, 'name' | 'brokerage' | 'email' | 'notif'>>) {
  setState((s) => ({ ...s, ...p }));
}
export function setAfter(after: State['after']) {
  setState((s) => ({ ...s, after }));
}
export function signedIn(email: string) {
  setState((s) => ({ ...s, signedIn: true, email }));
}
export function signOut() {
  setState((s) => ({ ...s, signedIn: false }));
}
export function deleteAccount() {
  setState(() => freshState());
}
