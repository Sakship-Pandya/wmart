import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/** Plain ← arrow back to the previous list. The label is read out by screen readers and shown on hover. */
export function BackLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      title={typeof children === "string" ? `Back to ${children}` : undefined}
      className={cn(
        "group -ml-1.5 flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-brand/10 hover:text-brand focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-brand/30",
        className,
      )}
    >
      <ArrowLeft className="size-5.5 transition-transform group-hover:-translate-x-0.5" strokeWidth={2.25} aria-hidden />
      <span className="sr-only">Back to {children}</span>
    </Link>
  );
}
