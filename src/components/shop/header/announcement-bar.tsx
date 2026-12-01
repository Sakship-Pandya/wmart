import { BadgeCheck, Banknote, MessageCircle, ReceiptText, RotateCcw, Truck } from "lucide-react";
import { business } from "@/lib/site";

const messages = [
  { icon: Truck, text: "Free shipping across India" },
  { icon: Banknote, text: "Cash on Delivery available" },
  { icon: ReceiptText, text: "GST invoice with every order" },
  { icon: RotateCcw, text: `${business.returnWindowDays}-day easy returns` },
  { icon: BadgeCheck, text: "Genuine & tested parts" },
  { icon: MessageCircle, text: "Free compatibility check on WhatsApp" },
];

/**
 * Charcoal strip at the very top with WMart's selling points scrolling past (like the Maximize theme).
 * The list is rendered twice and slid left by half its width, so it loops without a gap.
 * Hovering pauses it; with "reduce motion" it stands still. Screen readers get the list once.
 */
export function AnnouncementBar() {
  const items = (hidden: boolean) =>
    messages.map((m) => (
      <li key={`${hidden}-${m.text}`} aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-2 px-6">
        <m.icon className="size-3.5 text-brand-foreground/70" aria-hidden />
        {m.text}
      </li>
    ));
  return (
    <div className="overflow-hidden bg-heading text-background">
      <ul
        aria-label="Why shop with WMart"
        className="flex w-max animate-marquee py-2 text-xs font-medium hover:[animation-play-state:paused] motion-reduce:animate-none"
      >
        {items(false)}
        {items(true)}
      </ul>
    </div>
  );
}
