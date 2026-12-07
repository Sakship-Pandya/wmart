import Link from "next/link";
import { BadgeCheck, MessageCircle, Search, Send } from "lucide-react";
import { Reveal } from "@/components/shop/reveal";
import { buttonVariants } from "@/components/ui/button";
import { whatsappUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

const steps = [
  { icon: Search, title: "Find the number", text: "Model sticker under your laptop, or the part number on the old battery/charger." },
  { icon: Send, title: "Send it on WhatsApp", text: "Share the number or a photo of the sticker." },
  { icon: BadgeCheck, title: "We confirm the fit", text: "You order only once we've checked it matches." },
];

/**
 * Home page wide banner: the most common question for a parts store is "will this fit my
 * laptop?", so it explains the free WhatsApp compatibility check in three steps.
 */
export function CompatibilityBanner() {
  return (
    <Reveal as="section" className="relative overflow-hidden rounded-3xl bg-heading px-6 py-10 text-background sm:px-10 sm:py-12">
      <div aria-hidden className="pointer-events-none absolute -top-24 -left-20 size-80 rounded-full bg-brand/30 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-16 -bottom-28 size-80 rounded-full bg-primary/30 blur-3xl" />
      <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <p className="inline-flex rounded-full bg-brand px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-foreground">
            Free compatibility check
          </p>
          <h2 className="text-2xl font-bold leading-tight text-background sm:text-3xl">Not sure which part fits your laptop?</h2>
          <p className="text-background/75">Send us your laptop model or part number and we&apos;ll tell you exactly what to order.</p>
          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants(), "h-11 rounded-full bg-brand px-6 text-base font-semibold text-brand-foreground hover:bg-brand/85")}
            >
              <MessageCircle data-icon="inline-start" />
              Ask on WhatsApp
            </a>
            <Link
              href="/faq"
              className={cn(buttonVariants(), "h-11 rounded-full bg-background/10 px-6 text-base font-semibold text-background hover:bg-background/20")}
            >
              How it works
            </Link>
          </div>
        </div>

        <ol className="grid gap-3 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-background/8 p-4 ring-1 ring-background/10 backdrop-blur-sm">
              <span className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-full bg-brand text-brand-foreground">
                  <s.icon className="size-4" />
                </span>
                <span className="text-xs font-bold text-background/60">STEP {i + 1}</span>
              </span>
              <p className="mt-3 font-semibold text-background">{s.title}</p>
              <p className="mt-1 text-sm text-background/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}
