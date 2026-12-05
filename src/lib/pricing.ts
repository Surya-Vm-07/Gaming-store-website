import { ADDONS } from "@/data/addons";
import { DURATIONS } from "@/data/zones";
import type { BookingDraft, Quote, QuoteLine, Zone } from "@/types/arena";
import type { CartItem, CartTotals, Product } from "@/types/store";

export const GST_RATE = 0.18;
/** Free shipping at or above this subtotal (₹, GST inclusive). */
export const FREE_SHIP_MIN = 10_000;
export const SHIP_FEE = 499;
export const MAX_LINE_QTY = 10;

/** Prices a rig booking. Rig and add-on prices are pre-tax; GST is added on top. */
export function quoteBooking(draft: BookingDraft, zone: Zone): Quote {
  const duration = DURATIONS.find((d) => d.id === draft.durationId) ?? DURATIONS[0]!;
  const lines: QuoteLine[] = [];

  if (duration.flat) {
    lines.push({ label: `Night Pass · ${duration.hours}h`, amount: zone.nightPass });
  } else {
    lines.push({
      label: `${zone.short} rig · ${duration.hours}h × ₹${zone.ratePerHour}`,
      amount: zone.ratePerHour * duration.hours,
    });
  }

  for (const sel of draft.addons) {
    const addon = ADDONS.find((a) => a.id === sel.addonId);
    if (!addon || sel.qty <= 0) continue;
    const qty = addon.unit === "session" ? 1 : sel.qty;
    lines.push({
      label: qty > 1 ? `${addon.name} × ${qty}` : addon.name,
      amount: addon.price * qty,
    });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  const gst = Math.round(subtotal * GST_RATE);
  return { lines, subtotal, gst, total: subtotal + gst };
}

/** Store prices are GST inclusive; shipping is waived at FREE_SHIP_MIN. */
export function cartTotals(items: readonly CartItem[], products: readonly Product[]): CartTotals {
  let count = 0;
  let subtotal = 0;
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    count += item.qty;
    subtotal += product.price * item.qty;
  }
  const shipping = subtotal === 0 || subtotal >= FREE_SHIP_MIN ? 0 : SHIP_FEE;
  return { count, subtotal, shipping, total: subtotal + shipping };
}
