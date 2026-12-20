import type { ArtId } from '@/data/art-types';
import type { PkgId, Stage } from '@/data/catalog';

/** A picture: one of the built-in drawings, or a photo on the phone / in storage. */
export type Pic = { k: 'scene'; id: ArtId } | { k: 'img'; uri: string };

export type Msg = { id: string; me: boolean; t: string; at: number };
export type Change = { at: string; picks: string[]; note: string };
export type Due = 'none' | 'pick' | string; // ISO date for the two quick picks

export type Order = {
  id: string;
  sample?: boolean;
  addr: string;
  type: string;
  pkg: PkgId;
  due: Due;
  dueDate: string;
  notes: string;
  photos: Pic[];
  photoCount: number;
  plan: string;
  planUri?: string;
  logo: Pic | null;
  stage: Stage;
  draftNo: number;
  created: number;
  log: { s: Stage; t: number }[];
  msgs: Msg[];
  changes: Change[];
  files: { v?: boolean; w?: boolean };
  /** Real video addresses, once ZTM uploads them. */
  draftUrl?: string;
  finalUrls?: { v?: string; w?: string };
};

export type DraftStep = 'address' | 'photos' | 'film' | 'when';
export type Draft = {
  addr: string;
  addrPicked: boolean;
  type: string;
  photos: Pic[];
  photoCount: number;
  plan: string;
  planUri?: string;
  logo: Pic | null;
  pkg: PkgId | '';
  due: Due;
  dueDate: string;
  notes: string;
  step: DraftStep;
};

/** What to do once sign-in finishes. */
export type After = 'send' | 'home' | null;

export type State = {
  v: 1;
  signedIn: boolean;
  email: string;
  name: string;
  brokerage: string;
  notif: boolean;
  orders: Order[];
  draft: Draft | null;
  sample: Order | null;
  after: After;
};
