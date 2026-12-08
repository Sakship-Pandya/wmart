import { AddressForm } from "@/components/shop/forms/address-form";
import { BackLink } from "@/components/ui/back-link";
import { requireCustomer } from "@/lib/customer-session";

export const metadata = { title: "Add address" };

// My account → Addresses → Add address
export default async function NewAddressPage() {
  const customer = await requireCustomer("/account/addresses/new");
  const initial = { fullName: [customer.firstName, customer.lastName].filter(Boolean).join(" "), phone: customer.phone ?? "" };
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <BackLink href="/account/addresses">Addresses</BackLink>
        <h2 className="text-2xl font-bold">Add a new address</h2>
      </div>
      <AddressForm initial={initial} />
    </div>
  );
}
