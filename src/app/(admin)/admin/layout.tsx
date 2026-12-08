import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminSidebar, SIDEBAR_COOKIE } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { requireAdmin, getAdminSession } from "@/lib/auth";
import { getAdminNavCounts } from "@/server/queries/admin/dashboard";

// Layout for every /admin page (admin-panel developer).
// Lives in its own route group, so the store header/footer are not shown here.
// `data-admin-shell` switches the admin to its own light theme in WMart orange (see globals.css).

// Admin panel reads session cookies at request time.
export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  // If user is not authenticated, render clean centered page without sidebar (for /admin/login)
  if (!session) {
    return (
      <div data-admin-shell className="flex min-h-screen items-center justify-center p-4">
        {children}
      </div>
    );
  }

  // Badge counts in the sidebar (orders to process, products to restock).
  const [counts, cookieStore] = await Promise.all([getAdminNavCounts().catch(() => undefined), cookies()]);
  const collapsed = cookieStore.get(SIDEBAR_COOKIE)?.value === "collapsed";

  return (
    <div data-admin-shell className="flex min-h-screen">
      {/* Tablets and up: collapsible sidebar. Phones: ☰ drawer inside the top bar. */}
      <AdminSidebar session={session} counts={counts} defaultCollapsed={collapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar session={session} counts={counts} />
        {/* min-w-0 lets the content area shrink to the screen width; without it a wide
            table pushes the whole page sideways instead of scrolling inside its own box. */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 print:bg-white print:p-0">
          <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}

// Checks the admin login on every request before showing any admin page.
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}
