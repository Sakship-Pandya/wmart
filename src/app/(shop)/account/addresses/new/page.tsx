import { AddressForm } from "@/components/shop/forms/address-form";
import { requireCustomer } from "@/lib/customer-session";

export const metadata = { title: "Add address" };

// My account → Addresses → Add address
export default async function NewAddressPage() {
  const customer = await requireCustomer("/account/addresses/new");
  const initial = { fullName: [customer.firstName, customer.lastName].filter(Boolean).join(" "), phone: customer.phone ?? "" };
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">Add a new address</h2>
      <AddressForm initial={initial} />
    </div>
  );
}
