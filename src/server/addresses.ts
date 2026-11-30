import "server-only";
import { db } from "@/lib/db";
import type { AddressSnapshot } from "@/lib/orders";

// Address book helpers shared by checkout and My account → Addresses.

/** Most addresses one customer can save. */
export const MAX_ADDRESSES = 50;

const norm = (v: string | null | undefined) => (v ?? "").trim().replace(/\s+/g, " ").toLowerCase();
const fields = ["fullName", "phone", "line1", "line2", "city", "state", "pincode"] as const;

/** True when two addresses are the same (ignoring case and extra spaces). */
export function sameAddress(a: AddressSnapshot, b: AddressSnapshot) {
  return fields.every((f) => norm(a[f]) === norm(b[f]));
}

/**
 * Saves an address used at checkout to the customer's address book. If it is already saved,
 * it is only marked as just used (so it is listed first next time) – never duplicated.
 */
export async function rememberAddress(customerId: string, type: "SHIPPING" | "BILLING", address: AddressSnapshot) {
  const saved = await db.address.findMany({ where: { customerId, pincode: address.pincode.trim() } });
  const match = saved.find((a) => sameAddress(a, address));
  if (match) {
    await db.address.update({ where: { id: match.id }, data: { updatedAt: new Date() } });
    return;
  }
  if ((await db.address.count({ where: { customerId } })) >= MAX_ADDRESSES) return;
  await db.address.create({
    data: {
      customerId,
      type,
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 || null,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
  });
}
