/* EnquiryBasket — dishes and quantities a customer wants to order, sent as
   one WhatsApp message. Shared by every food experience; kept on this device only. */
import { waLink } from './config.js';
import { byId } from './catalog.js';

const KEY = 'swb-basket-v1';
const MAX_QTY = 20;

export function createBasket() {
  let lines = new Map(); // id -> qty
  let note = '';
  const subs = new Set();

  function load() {
    lines = new Map(); note = '';
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!saved) return;
      lines = new Map((saved.lines || []).filter(([id, q]) => byId(id) && q > 0).map(([id, q]) => [id, Math.min(q, MAX_QTY)]));
      note = String(saved.note || '').slice(0, 300);
    } catch { /* storage unavailable: start empty */ }
  }
  load();

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ lines: [...lines], note })); } catch { /* ignore */ } };
  const emit = change => { save(); subs.forEach(fn => fn(change)); };

  // another tab, or coming back with the browser's Back button: pick up the latest order
  const refresh = () => { load(); subs.forEach(fn => fn({ reloaded: true })); };
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) refresh(); });
  addEventListener('pageshow', e => { if (e.persisted) refresh(); });

  return {
    qty: id => lines.get(id) || 0,
    set(id, q) {
      q = Math.max(0, Math.min(MAX_QTY, q | 0));
      const before = lines.get(id) || 0;
      if (q === before) return;
      q ? lines.set(id, q) : lines.delete(id);
      emit({ id, qty: q, before });
    },
    add(id) { this.set(id, this.qty(id) + 1); },
    remove(id) { this.set(id, this.qty(id) - 1); },
    clear() { lines.clear(); note = ''; emit({ cleared: true }); },
    get note() { return note; },
    setNote(v) { note = String(v).slice(0, 300); save(); },
    lines: () => [...lines].map(([id, qty]) => ({ dish: byId(id), qty })),
    count: () => [...lines.values()].reduce((a, b) => a + b, 0),
    size: () => lines.size,
    max: MAX_QTY,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    message() {
      const items = this.lines().map(l => `• ${l.dish.name} × ${l.qty}`).join('\n');
      return `Hi Swaadbhar Kitchen, I'd like to order:\n${items}` +
        (note.trim() ? `\n\nNote: ${note.trim()}` : '') +
        `\n\nPlease confirm availability and the total. Thank you!`;
    },
    whatsappUrl() { return waLink(this.message()); }
  };
}
