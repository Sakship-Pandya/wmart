"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AddressFields } from "@/components/shop/forms/address-fields";
import type { FormState } from "@/lib/validation/forms";
import { cn } from "@/lib/utils";

export type PickerAddress = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
};

const NEW = "new";
const FIELDS = ["fullName", "phone", "line1", "line2", "city", "state", "pincode"] as const;
/** Saved addresses shown before "Show all". */
const SHOWN = 4;

/**
 * Checkout address step for signed-in customers: pick one of their saved addresses, or
 * "Use a new address" to type one. A picked address is sent as hidden "<prefix>.<field>"
 * inputs, so the server reads it exactly like typed fields. Without saved addresses it
 * is just the address fields.
 */
export function AddressPicker({
  prefix,
  addresses,
  defaultId,
  state,
  newInitial,
}: {
  prefix: "shipping" | "billing";
  addresses: PickerAddress[];
  defaultId?: string;
  state: FormState;
  /** Prefill for a new address (e.g. the customer's name and mobile). */
  newInitial?: Parameters<typeof AddressFields>[0]["initial"];
}) {
  const [selected, setSelected] = useState(defaultId && addresses.some((a) => a.id === defaultId) ? defaultId : (addresses[0]?.id ?? NEW));
  const [showAll, setShowAll] = useState(false);

  if (addresses.length === 0) return <AddressFields prefix={prefix} state={state} initial={newInitial} />;

  // Keep the picked address visible even when it is past the first few.
  const visible = showAll ? addresses : addresses.filter((a, i) => i < SHOWN || a.id === selected);
  const picked = addresses.find((a) => a.id === selected);

  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label={prefix === "shipping" ? "Shipping address" : "Billing address"} className="grid gap-3 sm:grid-cols-2">
        {visible.map((a) => (
          <Option key={a.id} name={`${prefix}-pick`} checked={selected === a.id} onSelect={() => setSelected(a.id)}>
            <span className="block font-semibold text-heading">{a.fullName}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {a.line1}
              {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} – {a.pincode}
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">Mobile: {a.phone}</span>
          </Option>
        ))}
        <Option name={`${prefix}-pick`} checked={selected === NEW} onSelect={() => setSelected(NEW)}>
          <span className="flex items-center gap-2 font-semibold text-heading">
            <Plus className="size-4 text-brand" />
            Use a new address
          </span>
          <span className="mt-0.5 block text-sm text-muted-foreground">It will be saved to your account for next time.</span>
        </Option>
      </div>

      {addresses.length > visible.length && (
        <button type="button" onClick={() => setShowAll(true)} className="text-sm font-medium text-brand hover:underline">
          Show all {addresses.length} saved addresses
        </button>
      )}

      {picked ? (
        FIELDS.map((f) => <input key={f} type="hidden" name={`${prefix}.${f}`} value={picked[f] ?? ""} />)
      ) : (
        <div className="animate-in fade-in slide-in-from-top-2 pt-2 duration-300 motion-reduce:animate-none">
          <AddressFields prefix={prefix} state={state} initial={newInitial} />
        </div>
      )}
    </div>
  );
}

function Option({ name, checked, onSelect, children }: { name: string; checked: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer gap-3 rounded-2xl border p-4 transition",
        checked ? "border-brand bg-brand/5" : "hover:border-foreground/20",
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="mt-1 size-4 shrink-0 accent-brand" />
      <span className="min-w-0">
        {children}
      </span>
    </label>
  );
}
