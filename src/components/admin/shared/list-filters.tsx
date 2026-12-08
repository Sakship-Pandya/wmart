"use client";

import { useTransition } from "react";
import { searchFieldBox, searchFieldButton, searchFieldIcon, searchFieldInput } from "@/components/admin/shared/search-field";
import { cn } from "@/lib/utils";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminSelect } from "@/components/admin/shared/admin-select";

export interface FilterSelect {
  /** URL search param name, e.g. "payment" */
  param: string;
  label: string;
  options: { value: string; label: string }[];
  /** Value that means "no filter" (removed from the URL). Defaults to "". */
  defaultValue?: string;
}

/**
 * Search box + dropdown filters that keep their state in the URL, like the products page.
 */
export function ListFilters({
  placeholder,
  selects = [],
}: {
  placeholder: string;
  selects?: FilterSelect[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentQ = searchParams.get("q") ?? "";

  function push(params: URLSearchParams) {
    params.delete("page");
    const qs = params.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  }

  function setParam(name: string, value: string, defaultValue = "") {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === defaultValue) params.delete(name);
    else params.set(name, value);
    push(params);
  }


  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-3 shadow-xs md:flex-row md:items-center">
      <form
        className={cn(searchFieldBox, "flex-1")}
        onSubmit={(e) => {
          e.preventDefault();
          setParam("q", String(new FormData(e.currentTarget).get("q") ?? "").trim());
        }}
      >
        <Search className={searchFieldIcon} aria-hidden />
        <input key={currentQ} type="search" name="q" defaultValue={currentQ} placeholder={placeholder} aria-label={placeholder} className={searchFieldInput} />
        <Button
          type="submit"
          size="sm"
          variant="ghost"
          disabled={isPending}
          className={searchFieldButton}
        >
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        {selects.map((s) => (
          <AdminSelect
            key={s.param}
            aria-label={s.label}
            size="sm"
            className="w-auto min-w-36"
            value={searchParams.get(s.param) ?? s.defaultValue ?? ""}
            onValueChange={(v) => setParam(s.param, v, s.defaultValue)}
            disabled={isPending}
            options={s.options}
          />
        ))}
      </div>
    </div>
  );
}
