// Admin quick search for the Ctrl+K palette (admin only):
//   GET /api/admin/search?q=10034 | WM10034 | rahul@ | 98250 | HS04 | Lenovo battery
// Returns up to 5 orders, products and customers.
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { formatOrderNumber, orderStatusInfo } from "@/lib/orders";

const TAKE = 5;

export async function GET(request: Request) {
  if (!(await getAdminSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return Response.json({ orders: [], products: [], customers: [] });

  const contains = { contains: q, mode: "insensitive" as const };
  // "WM10034", "#10034" or "10034" → that order number.
  const digits = q.replace(/^(wm|#)/i, "");
  const orderNumber = /^\d{1,9}$/.test(digits) ? Number(digits) : undefined;

  const [orders, products, customers] = await Promise.all([
    db.order.findMany({
      where: {
        OR: [
          ...(orderNumber !== undefined ? [{ orderNumber }] : []),
          { email: contains },
          { phone: { contains: q } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: TAKE,
      select: { id: true, orderNumber: true, email: true, total: true, status: true },
    }),
    db.product.findMany({
      where: {
        OR: [{ title: contains }, { slug: contains }, { partNumbers: { some: { code: contains } } }],
      },
      orderBy: { updatedAt: "desc" },
      take: TAKE,
      select: { id: true, title: true, stock: true, isActive: true },
    }),
    db.customer.findMany({
      where: {
        OR: [{ email: contains }, { firstName: contains }, { lastName: contains }, { displayName: contains }, { phone: { contains: q } }],
      },
      orderBy: { createdAt: "desc" },
      take: TAKE,
      select: { id: true, email: true, firstName: true, lastName: true, displayName: true },
    }),
  ]);

  return Response.json({
    orders: orders.map((o) => ({
      href: `/admin/orders/${o.id}`,
      title: formatOrderNumber(o.orderNumber),
      detail: `${o.email} · ₹${Math.round(o.total / 100).toLocaleString("en-IN")} · ${orderStatusInfo[o.status].label}`,
    })),
    products: products.map((p) => ({
      href: `/admin/products/${p.id}`,
      title: p.title,
      detail: !p.isActive ? "Hidden" : p.stock > 0 ? `${p.stock} in stock` : "Out of stock",
    })),
    customers: customers.map((c) => ({
      href: `/admin/customers/${c.id}`,
      title: c.displayName || [c.firstName, c.lastName].filter(Boolean).join(" ") || c.email,
      detail: c.email,
    })),
  });
}
