import { notFound } from "next/navigation";
import { BackLink } from "@/components/ui/back-link";
import { AddressForm } from "@/components/shop/forms/address-form";
import { requireCustomer } from "@/lib/customer-session";
import { getCustomerAddress } from "@/server/queries/account";

export const metadata = { title: "Edit address" };

// My account → Addresses → Edit (only the signed-in customer's own addresses).
export default async function EditAddressPage({ params }: PageProps<"/account/addresses/[id]">) {
  const { id } = await params;
  const customer = await requireCustomer(`/account/addresses/${id}`);
  const saved = await getCustomerAddress(customer.id, id);
  if (!saved) notFound();
  const initial = { fullName: saved.fullName, phone: saved.phone, line1: saved.line1, line2: saved.line2 ?? "", city: saved.city, state: saved.state, pincode: saved.pincode };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <BackLink href="/account/addresses">Addresses</BackLink>
        <h2 className="text-2xl font-bold">Edit address</h2>
      </div>
      <AddressForm id={saved.id} initial={initial} />
    </div>
  );
}
