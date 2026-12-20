/** Fixed content from the approved prototype. Film names and prices are placeholders until ZTM sets packages. */
import type { IconName } from '@/components/icon';
import type { ArtId } from './art-types';

export type PkgId = 'listing' | 'build' | 'market';
export type Pkg = { id: PkgId; name: string; cat: string; icon: IconName; desc: string; price: string };

export const PKGS: Pkg[] = [
  { id: 'listing', name: 'Listing film', cat: 'Listings', icon: 'house', desc: 'One property, told as a short cinematic reel.', price: '[Your price]' },
  { id: 'build', name: 'Build story', cat: 'New builds', icon: 'tower', desc: 'Your project, from empty lot to finished build.', price: '[Your price]' },
  { id: 'market', name: 'Market explainer', cat: 'Market updates', icon: 'chart', desc: 'A voiced update on your market, in your brand.', price: '[Your price]' },
];

export function pkg(id: string | null | undefined): Pkg {
  return PKGS.find((p) => p.id === id) ?? PKGS[0];
}

export const TYPES = ['House', 'Condo', 'Estate', 'New build', 'Commercial', 'Land'] as const;

/** Sample suggestions until an address service is chosen. */
export const SAMPLE_ADDRESSES = [
  '41 Marlowe Park Drive, Oakville',
  '88 Harbour Crest Road, Toronto',
  '5 Alder Ridge Court, King City',
  '17 Linden Shore Way, Mississauga',
  '230 Kestrel Point, Burlington',
  '9 Foxhollow Mews, Vaughan',
];

export type Stage = 'received' | 'invoiced' | 'production' | 'draft' | 'revisions' | 'delivered';
export const STAGES: Stage[] = ['received', 'production', 'draft', 'revisions', 'delivered'];
export const LABELS = ['Received', 'In production', 'Draft ready', 'Revisions', 'Delivered'];
export const HEAD: Record<Stage, string> = {
  received: 'Order received',
  invoiced: 'Your price is confirmed',
  production: 'Making your film',
  draft: 'Your draft is ready',
  revisions: 'Making your changes',
  delivered: 'Your film is delivered',
};
export const LATEST: Record<Stage, string> = {
  received: 'We have your order. Your price is on its way by email.',
  invoiced: 'Pay the invoice we emailed and we start right away.',
  production: 'Payment received. We will tell you when the draft is ready.',
  draft: 'Watch it, then approve it or ask for a change.',
  revisions: 'We have your notes. A new draft is on its way.',
  delivered: 'Download it and post it.',
};
export const TIMELINE_NOTES = ['', 'After the invoice is paid', 'You watch it here first', 'Only if you ask for changes', 'Vertical and wide files'];
export const CHANGE_OPTIONS = ['Different music', 'Fix the text', 'Change the pacing', 'Swap this shot'];

/** Sample film length in seconds (the slideshow stand-in for a real reel). */
export const SAMPLE_LEN = 32;

export const FILM_PICS: Record<PkgId, ArtId[]> = {
  listing: ['listing', 'interior', 'terrace'],
  build: ['build', 'listing'],
  market: ['market', 'build'],
};

export const POLICY_URLS = {
  Help: 'https://ztmstudios.com/help',
  'Privacy policy': 'https://ztmstudios.com/privacy',
  Terms: 'https://ztmstudios.com/terms',
} as const;
