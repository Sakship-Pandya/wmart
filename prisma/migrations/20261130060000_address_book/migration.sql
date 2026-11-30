-- Customers can keep many saved addresses (not just one shipping + one billing).
DROP INDEX "Address_customerId_type_key";

CREATE INDEX "Address_customerId_idx" ON "Address"("customerId");
