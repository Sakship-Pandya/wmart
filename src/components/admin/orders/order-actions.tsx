"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminSelect } from "@/components/admin/shared/admin-select";
import { useConfirm } from "@/components/admin/shared/confirm-dialog";
import type { OrderStatus, PaymentStatus, ShipmentStatus } from "@/generated/prisma/enums";
import {
  PAYMENT_STATUSES,
  SHIPMENT_STATUSES,
  orderStatusInfo,
  paymentStatusInfo,
  shipmentStatusLabel,
} from "@/lib/orders";
import {
  addOrderNote,
  bookDelhiveryShipment,
  refreshDelhiveryTracking,
  saveShipment,
  updateOrderStatus,
  updatePaymentStatus,
  type DelhiveryActionResult,
} from "@/server/actions/admin/orders";

function useAction() {
  const [isPending, startTransition] = useTransition();
  const run = (fn: () => Promise<unknown>, success: string, after?: () => void) =>
    startTransition(async () => {
      try {
        await fn();
        toast.success(success);
        after?.();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  return { isPending, run };
}

export function OrderStatusForm({ orderId, nextStatuses }: { orderId: string; nextStatuses: OrderStatus[] }) {
  const { isPending, run } = useAction();
  const [next, setNext] = useState<OrderStatus | "">(nextStatuses[0] ?? "");
  const [note, setNote] = useState("");
  const { confirm, confirmDialog } = useConfirm();

  if (nextStatuses.length === 0) {
    return <p className="text-sm text-muted-foreground">This order is closed. No further status changes.</p>;
  }
  const cancelling = next === "CANCELLED";

  return (
    <form
      className="space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!next) return;
        if (
          cancelling &&
          !(await confirm({
            title: "Cancel this order?",
            description: "Its items will be returned to stock.",
            confirmLabel: "Cancel order",
            cancelLabel: "Keep order",
            destructive: true,
          }))
        )
          return;
        run(() => updateOrderStatus(orderId, next, note), `Order marked ${orderStatusInfo[next].label.toLowerCase()}`, () => setNote(""));
      }}
    >
      <label className="text-xs font-medium text-muted-foreground" htmlFor="next-status">
        Change status to
      </label>
      <AdminSelect
        id="next-status"
        value={next}
        onValueChange={(v) => setNext(v as OrderStatus)}
        disabled={isPending}
        options={nextStatuses.map((s) => ({ value: s, label: orderStatusInfo[s].label }))}
      />
      <Textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={cancelling ? "Reason for cancelling (required)" : "Note for the timeline (optional)"}
        rows={2}
        maxLength={500}
        disabled={isPending}
      />
      <Button type="submit" size="sm" className="w-full" variant={cancelling ? "destructive" : "default"} disabled={isPending || !next}>
        {isPending ? "Saving…" : cancelling ? "Cancel order" : "Update status"}
      </Button>
      {confirmDialog}
    </form>
  );
}

export function PaymentStatusForm({ orderId, current }: { orderId: string; current: PaymentStatus }) {
  const { isPending, run } = useAction();
  const [status, setStatus] = useState<PaymentStatus>(current);

  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => updatePaymentStatus(orderId, status), "Payment status updated");
      }}
    >
      <AdminSelect
        aria-label="Payment status"
        value={status}
        onValueChange={(v) => setStatus(v as PaymentStatus)}
        disabled={isPending}
        options={PAYMENT_STATUSES.map((s) => ({ value: s, label: paymentStatusInfo[s].label }))}
      />
      <Button type="submit" size="sm" variant="outline" disabled={isPending || status === current}>
        Save
      </Button>
    </form>
  );
}

export function ShipmentForm({
  orderId,
  awb,
  status,
}: {
  orderId: string;
  awb: string | null;
  status: ShipmentStatus | null;
}) {
  const { isPending, run } = useAction();
  const [awbValue, setAwb] = useState(awb ?? "");
  const [statusValue, setStatus] = useState<ShipmentStatus>(status ?? "PENDING");

  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveShipment(orderId, { awb: awbValue, status: statusValue }), "Shipment saved");
      }}
    >
      <label className="text-xs font-medium text-muted-foreground" htmlFor="awb">
        Delhivery AWB number
      </label>
      <Input id="awb" value={awbValue} onChange={(e) => setAwb(e.target.value)} placeholder="e.g. 1234567890123" className="font-mono" disabled={isPending} />
      <AdminSelect
        aria-label="Shipment status"
        value={statusValue}
        onValueChange={(v) => setStatus(v as ShipmentStatus)}
        disabled={isPending}
        options={SHIPMENT_STATUSES.map((s) => ({ value: s, label: shipmentStatusLabel[s] }))}
      />
      <Button type="submit" size="sm" variant="outline" className="w-full" disabled={isPending}>
        {isPending ? "Saving…" : "Save shipment"}
      </Button>
    </form>
  );
}

/** "Book with Delhivery" (creates the AWB) and "Refresh tracking". Manual entry below stays as a fallback. */
export function DelhiveryActions({
  orderId,
  awb,
  configured,
  canBook,
}: {
  orderId: string;
  awb: string | null;
  configured: boolean;
  canBook: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const go = (fn: () => Promise<DelhiveryActionResult>) =>
    startTransition(async () => {
      try {
        const r = await fn();
        if (r.ok) toast.success(r.message);
        else toast.error(r.error);
      } catch {
        toast.error("Couldn't reach the server. Please try again.");
      }
    });

  if (!configured) {
    return (
      <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
        Delhivery isn&apos;t connected yet (DELHIVERY_API_TOKEN). Enter the AWB by hand below.
      </p>
    );
  }
  if (awb) {
    return (
      <Button type="button" size="sm" variant="outline" className="w-full" disabled={isPending} onClick={() => go(() => refreshDelhiveryTracking(orderId))}>
        {isPending ? "Checking…" : "Refresh tracking from Delhivery"}
      </Button>
    );
  }
  return (
    <div className="space-y-1">
      <Button type="button" size="sm" className="w-full" disabled={isPending || !canBook} onClick={() => go(() => bookDelhiveryShipment(orderId))}>
        {isPending ? "Booking…" : "Book with Delhivery"}
      </Button>
      {!canBook && <p className="text-xs text-muted-foreground">Confirm the order first.</p>}
    </div>
  );
}

export function OrderNoteForm({ orderId }: { orderId: string }) {
  const { isPending, run } = useAction();
  const [note, setNote] = useState("");
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => addOrderNote(orderId, note), "Note added", () => setNote(""));
      }}
    >
      <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a private note (only admins see this)" rows={2} maxLength={1000} disabled={isPending} />
      <Button type="submit" size="sm" variant="outline" disabled={isPending || !note.trim()}>
        {isPending ? "Adding…" : "Add note"}
      </Button>
    </form>
  );
}
