"use client";

import { useState, useTransition } from "react";
import { searchFieldBox, searchFieldIcon, searchFieldInput } from "@/components/admin/shared/search-field";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Search, ExternalLink, Package, Tag } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ClickableRow } from "@/components/admin/shared/clickable-row";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteBrand } from "@/server/actions/admin/brands";

interface BrandItem {
  id: string;
  name: string;
  slug: string;
  _count: {
    products: number;
  };
}

interface BrandListProps {
  initialBrands: BrandItem[];
}

export function BrandList({ initialBrands }: BrandListProps) {
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  // Delete Dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState<BrandItem | null>(null);

  const filteredBrands = initialBrands.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.slug.toLowerCase().includes(search.toLowerCase())
  );

  function handleOpenDelete(brand: BrandItem) {
    setBrandToDelete(brand);
    setDeleteDialogOpen(true);
  }

  function confirmDelete() {
    if (!brandToDelete) return;

    startTransition(async () => {
      try {
        await deleteBrand(brandToDelete.id);
        toast.success(`Brand "${brandToDelete.name}" deleted`);
        setDeleteDialogOpen(false);
        setBrandToDelete(null);
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Failed to delete brand");
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Brands table, with its search box and Add button along the top */}
      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        {/* Search & Actions Bar */}
        <div className="flex flex-col gap-3 border-b bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className={cn(searchFieldBox, "flex-1 sm:max-w-sm")}>
            <Search className={searchFieldIcon} aria-hidden />
            <input
              type="search"
              aria-label="Search brands"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brands…"
              className={searchFieldInput}
            />
          </div>

          <Link href="/admin/brands/new" className={buttonVariants({ size: "sm" })}>
            <Plus className="size-4 mr-1.5" />
            Add Brand
          </Link>
        </div>
        <Table className="text-base">
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="hidden w-10 sm:table-cell"></TableHead>
              <TableHead>Brand Name</TableHead>
              <TableHead>Assigned Products</TableHead>
              <TableHead className="w-28 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBrands.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  No brands found.
                </TableCell>
              </TableRow>
            ) : (
              filteredBrands.map((brand, i) => (
                <ClickableRow
                  href={`/admin/brands/${brand.id}`}
                  key={brand.id}
                  className="catalogue-row hover:bg-muted/30"
                  style={{ "--row-i": Math.min(i, 12) } as React.CSSProperties}
                >
                  <TableCell className="hidden sm:table-cell">
                    <div className="flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      <Tag className="size-3.5" />
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-normal font-medium text-foreground [overflow-wrap:anywhere]">
                    <div className="flex items-center gap-1">
                      <span>
                        {brand.name}
                      </span>
                      <Link
                        href={`/brand/${brand.slug}`}
                        target="_blank"
                        aria-label={`Open ${brand.name} in the store`}
                        title="Open in the store"
                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-brand/10 hover:text-brand"
                      >
                        <ExternalLink className="size-3.5" />
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/products?brand=${brand.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm text-foreground hover:text-brand"
                    >
                      <Package className="size-3.5 text-muted-foreground" />
                      <Badge variant="secondary" className="text-sm font-normal">
                        {brand._count.products} products
                      </Badge>
                    </Link>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/brands/${brand.id}`}
                        className={buttonVariants({ variant: "ghost", size: "icon-sm", className: "size-8" })}
                      >
                        <Edit className="size-3.5" />
                        <span className="sr-only">Edit</span>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleOpenDelete(brand)}
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </ClickableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Brand</DialogTitle>
            <DialogDescription>
              {brandToDelete && brandToDelete._count.products > 0 ? (
                <span className="text-destructive font-medium block">
                  Cannot delete &ldquo;{brandToDelete.name}&rdquo; because it has{" "}
                  {brandToDelete._count.products} associated products. You must reassign or remove
                  those products first.
                </span>
              ) : (
                <>
                  Are you sure you want to delete brand &ldquo;{brandToDelete?.name}&rdquo;? This
                  action cannot be undone.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            {brandToDelete && brandToDelete._count.products === 0 && (
              <Button
                type="button"
                variant="destructive"
                onClick={confirmDelete}
                disabled={isPending}
              >
                {isPending ? "Deleting..." : "Delete Brand"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
