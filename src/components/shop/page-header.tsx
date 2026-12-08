import { BackLink } from "@/components/ui/back-link";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";

// Breadcrumbs + page title + optional intro, used at the top of content pages.
export function PageHeader({
  title,
  intro,
  crumbs,
  back,
}: {
  title: string;
  intro?: string;
  crumbs?: Crumb[];
  /** ← arrow above the title, back to the page this one belongs to. */
  back?: { href: string; label: string };
}) {
  return (
    <div className="space-y-3">
      <Breadcrumbs items={crumbs ?? [{ label: "Home", href: "/" }, { label: title }]} />
      {back && <BackLink href={back.href}>{back.label}</BackLink>}
      <h1 className="text-4xl font-bold">{title}</h1>
      {intro && <p className="max-w-2xl text-muted-foreground">{intro}</p>}
    </div>
  );
}
