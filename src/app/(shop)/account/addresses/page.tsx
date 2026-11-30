import Link from "next/link";
import { CircleCheck, Plus, SquarePen, Trash2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { requireCustomer } from "@/lib/customer-session";
import { getCustomerAddresses } from "@/server/queries/account";
import { deleteAddress } from "@/server/actions/forms";
import { cn } from "@/lib/utils";

export const metadata = { title: "Addresses" };

// My account → Addresses: every address the customer has saved or used at checkout.
// Checkout lists them all so the customer can pick one (or enter a new one).
export default async function AddressesPage({ searchParams }: PageProps<"/account/addresses">) {
  const customer = await requireCustomer("/account/addresses");
  const [addresses, { saved, deleted }] = await Promise.all([getCustomerAddresses(customer.id), searchParams]);

  return (
    <div className="space-y-6">
      {(saved || deleted) && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-success/10 px-4 py-3 text-sm text-success">
          <CircleCheck className="size-4" /> {deleted ? "Address deleted." : "Address saved."}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          Addresses you use at checkout are saved here, so you can pick them again next time.
        </p>
        <Link href="/account/addresses/new" className={cn(buttonVariants(), "h-10 rounded-full px-5 font-semibold")}>
          <Plus data-icon="inline-start" />
          Add address
        </Link>
      </div>
      {addresses.length === 0 ? (
        <p className="rounded-2xl border p-6 italic text-muted-foreground">You have not saved any addresses yet.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="flex flex-col justify-between gap-4 rounded-2xl border p-5">
              <address className="space-y-0.5 text-sm not-italic text-heading">
                <p className="font-semibold">{a.fullName}</p>
                <p>{a.line1}</p>
                {a.line2 && <p>{a.line2}</p>}
                <p>{a.city}, {a.state} – {a.pincode}</p>
                <p className="pt-1 text-muted-foreground">Mobile: {a.phone}</p>
              </address>
              <div className="flex items-center gap-4 text-sm font-medium">
                <Link href={`/account/addresses/${a.id}`} className="inline-flex items-center gap-1.5 text-brand hover:underline">
                  <SquarePen className="size-4" />
                  Edit
                </Link>
                <form action={deleteAddress}>
                  <input type="hidden" name="id" value={a.id} />
                  <button type="submit" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-4" />
                    Delete
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
