import type { PkgId } from '@/data/catalog';
import { city, short } from './format';

/** The title card shown at the start of a film. */
export function capFor(o: { addr: string; type?: string }, pk: PkgId) {
  if (pk === 'build') return { ey: 'From the ground up', st: short(o.addr) || 'Your project' };
  if (pk === 'market') return { ey: 'Your market in 60 seconds', st: city(o.addr) || 'Your market' };
  return { ey: [o.type, city(o.addr)].filter(Boolean).join(' · ') || 'Your listing', st: short(o.addr) || 'Your address' };
}
