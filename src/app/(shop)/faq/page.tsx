import type { Metadata } from "next";
import Link from "next/link";
import { CircleHelp, Mail, MessageCircle, PackageSearch, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { FaqAccordion, type FaqItem } from "@/components/shop/faq/faq-accordion";
import { Reveal } from "@/components/shop/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { business, contact, whatsappUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Shipping, Cash on Delivery, GST invoices, genuine parts, returns and finding the right battery or adapter.",
};

// Answers from the old WMart sites.
const faqs: FaqItem[] = [
  {
    q: "How do I find the right battery or adapter for my laptop?",
    a: (
      <>
        Check the model number on the sticker under your laptop (or the part number on your old
        battery/charger) and search for it on our store. You can also send the model number to us on{" "}
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-brand">
          WhatsApp at 78292 25000
        </a>{" "}
        and we will confirm compatibility before you order.
      </>
    ),
  },
  {
    q: "Is shipping really free?",
    a: (
      <>
        Yes. We offer free shipping on all orders across India. Orders are shipped with Delhivery and you
        can follow your parcel from the{" "}
        <Link href="/track-order" className="font-medium text-brand">Track order</Link> page.
      </>
    ),
  },
  {
    q: "Do you offer Cash on Delivery?",
    a: "Yes, Cash on Delivery is available on most pin codes in India. You can also pay online with PayU by UPI, debit/credit card, netbanking or wallets.",
  },
  {
    q: "Are your prices inclusive of GST? Will I get an invoice?",
    a: "All prices include 18% GST. A GST invoice is shared with every order.",
  },
  {
    q: "Are the products genuine?",
    a: "Yes. We sell original and high-grade compatible products that are quality-checked before dispatch. Each product page clearly states whether the item is original or compatible.",
  },
  {
    q: "What is your refund and exchange policy?",
    a: (
      <>
        If a product arrives damaged, defective or incompatible, request a return on WhatsApp within{" "}
        {business.returnWindowDays} days of delivery for a refund or replacement (after that, replacement under
        warranty). Please read our{" "}
        <Link href="/pages/refund-policy" className="font-medium text-brand">
          Refund &amp; Exchange policy
        </Link>{" "}
        for full details.
      </>
    ),
  },
];

// Full-width band: the background reaches both screen edges while the content stays in line with
// the page (the shadow paints the sides; clip-path stops it spilling above or below). Set --band.
const band = "bg-(--band) shadow-[0_0_0_100vmax_var(--band)] [clip-path:inset(0_-100vmax)]";

const helpLinks = [
  { icon: MessageCircle, title: "WhatsApp", detail: "78292 25000", href: whatsappUrl, external: true },
  { icon: Phone, title: "Call us", detail: contact.phoneDisplay, href: contact.phoneHref, external: false },
  { icon: Mail, title: "Email", detail: contact.email, href: `mailto:${contact.email}`, external: false },
  { icon: PackageSearch, title: "Track your order", detail: "Follow your Delhivery parcel", href: "/track-order", external: false },
];

// FAQ: full-width header band, the questions (slide open/closed and rise in as they scroll into view) with a help card
// beside them, and a full-width call to action at the end.
export default function FaqPage() {
  return (
    <div className="space-y-14">
      {/* -mt-6 cancels <main>'s top padding so the band touches the header. */}
      <section className={cn("-mt-6 py-12 [--band:var(--muted)] md:py-16", band)}>
        <div className="relative">
          <div aria-hidden className="pointer-events-none absolute -top-20 right-0 size-72 rounded-full bg-brand/15 blur-3xl" />
          <div className="relative space-y-5">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
            <p className="inline-flex animate-rise-in items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-sm font-semibold text-brand">
              <CircleHelp className="size-4" />
              Help centre
            </p>
            <h1 className="max-w-3xl animate-rise-in text-4xl font-bold tracking-tight [animation-delay:80ms] md:text-5xl">
              Frequently asked questions
            </h1>
            <p className="max-w-2xl animate-rise-in text-lg text-muted-foreground [animation-delay:160ms]">
              Quick answers about ordering, shipping, payments and returns.
            </p>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_340px]">
        <FaqAccordion items={faqs} />

        {/* Stays in view beside the questions on large screens. */}
        <Reveal as="aside" className="space-y-4 rounded-2xl border p-6 lg:sticky transition-[top] duration-300 ease-out motion-reduce:transition-none lg:top-[calc(var(--header-h,0px)+1.5rem)]">
          <div>
            <h2 className="text-xl font-bold">Can&apos;t find your answer?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Our team replies quickly, {business.supportHours}.</p>
          </div>
          <ul className="space-y-1">
            {helpLinks.map((l) => (
              <li key={l.title}>
                <a
                  href={l.href}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group/link flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-muted"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand transition group-hover/link:bg-brand group-hover/link:text-brand-foreground">
                    <l.icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-heading">{l.title}</span>
                    <span className="block truncate text-sm text-muted-foreground">{l.detail}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <Reveal as="section" className={cn("py-12 [--band:var(--brand)] md:py-14", band)}>
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-brand-foreground md:text-4xl">Not sure which part fits your laptop?</h2>
            <p className="max-w-xl text-brand-foreground/85">
              Send us your laptop model or the part number on your old battery or charger, and we&apos;ll confirm before you order.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants(), "h-11 rounded-full bg-background px-6 text-base font-semibold text-heading hover:bg-background/90")}
            >
              <MessageCircle data-icon="inline-start" />
              Chat on WhatsApp
            </a>
            <Link
              href="/contact"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-full border-brand-foreground/60 bg-transparent px-6 text-base font-semibold text-brand-foreground hover:bg-brand-foreground/10 hover:text-brand-foreground",
              )}
            >
              Contact us
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
