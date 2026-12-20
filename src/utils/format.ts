import type { Order } from '@/store/types';
import { STAGES, type Stage } from '@/data/catalog';

/** "41 Marlowe Park Drive" from "41 Marlowe Park Drive, Oakville". */
export const short = (a?: string) => String(a ?? '').split(',')[0];
export const city = (a?: string) => {
  const p = String(a ?? '').split(',');
  return p.length > 1 ? p[1].trim() : '';
};

export function plusDays(n: number, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + n);
  return d;
}
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function fmtDay(t: number, now = new Date()) {
  const d = new Date(t);
  if (d.toDateString() === now.toDateString()) return 'Today';
  return d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
}
export const fmtDue = (d: string | number) => new Date(d).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
export const clock = (t: number) => new Date(t).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });

/** Seconds as m:ss. */
export function tc(t: number) {
  const s = Math.max(0, Math.floor(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function dueText(o: Pick<Order, 'due' | 'dueDate'>) {
  if (o.due === 'none') return 'No rush';
  if (o.due === 'pick') return o.dueDate ? fmtDue(o.dueDate + 'T12:00:00') : 'Not set';
  return fmtDue(o.due + 'T12:00:00');
}

/** Index into the five tracker stages. "invoiced" sits inside Received. */
export const stageIndex = (s: Stage) => STAGES.indexOf(s === 'invoiced' ? 'received' : s);
export const isOpen = (o: Order) => o.stage !== 'delivered';
export const needsYou = (o: Order) => o.stage === 'draft' || o.stage === 'invoiced';

export const validEmail = (e?: string) => /^\S+@\S+\.\S+$/.test(e ?? '');
