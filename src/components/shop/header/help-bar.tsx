"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { contact } from "@/lib/site";

const links = [
  { href: "/pages/refund-policy", label: "Returns & Exchange" },
  { href: "/faq", label: "FAQs" },
  { href: "/track-order", label: "Track Order" },
  { href: "/contact", label: "Help & Support" },
];

/**
 * Thin help row under the menus (desktop): help pages on the left, phone and email on the right
 * (WhatsApp is the floating button). Shown on the home page only; every other page goes without it.
 */
export function HelpBar() {
  const pathname = usePathname();
  if (pathname !== "/") return null;
  return (
    <div className="hidden border-b lg:block">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 text-xs text-muted-foreground">
        <nav aria-label="Help">
          <ul className="flex items-center divide-x">
            {links.map((l) => (
              <li key={l.href} className="px-3 first:pl-0">
                <Link href={l.href} className="transition hover:text-brand">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex items-center gap-5">
          <li>
            <a href={contact.phoneHref} className="inline-flex items-center gap-1.5 transition hover:text-brand">
              <Phone className="size-3.5" aria-hidden /> {contact.phoneDisplay}
            </a>
          </li>
          <li>
            <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 transition hover:text-brand">
              <Mail className="size-3.5" aria-hidden /> {contact.email}
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}
