"use client";

import { useState, useTransition } from "react";
import { searchFieldBox, searchFieldIcon, searchFieldInput } from "@/components/admin/shared/search-field";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Edit, Trash2, Search, ExternalLink, Package, Layers } from "lucide-react";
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
import { deleteCategory } from "@/server/actions/admin/categories";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  _count: {
    products: number;
  };
}

interface CategoryListProps {
  initialCategories: CategoryItem[];
}

export function CategoryList({ initialCategories }: CategoryListProps) {
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  // Delete Dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryItem | null>(null);

  const filteredCategories = initialCategories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase())
  );

  function handleOpenDelete(category: CategoryItem) {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  }

  function confirmDelete() {
    if (!categoryToDelete) return;

    startTransition(async () => {
      try {
        await deleteCategory(categoryToDelete.id);
        toast.success(`Category "${categoryToDelete.name}" deleted`);
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Failed to delete category");
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Categories table, with its search box and Add button along the top */}
      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        {/* Search & Actions Bar */}
        <div className="flex flex-col gap-3 border-b bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className={cn(searchFieldBox, "flex-1 sm:max-w-sm")}>
            <Search className={searchFieldIcon} aria-hidden />
            <input
              type="search"
              aria-label="Search categories"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories…"
              className={searchFieldInput}
            />
          </div>

          <Link href="/admin/categories/new" className={buttonVariants({ size: "sm" })}>
            <Plus className="size-4 mr-1.5" />
            Add Category
          </Link>
        </div>
        <Table className="text-base">
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="hidden w-10 sm:table-cell"></TableHead>
              <TableHead>Category Name</TableHead>
              <TableHead>Assigned Products</TableHead>
              <TableHead className="w-28 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCategories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  No categories found.
                </TableCell>
              </TableRow>
            ) : (
              filteredCategories.map((category, i) => (
                <ClickableRow
                  href={`/admin/categories/${category.id}`}
                  key={category.id}
                  className="catalogue-row hover:bg-muted/30"
                  style={{ "--row-i": Math.min(i, 12) } as React.CSSProperties}
                >
                  <TableCell className="hidden sm:table-cell">
                    <div className="flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      <Layers className="size-3.5" />
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-normal font-medium text-foreground [overflow-wrap:anywhere]">
                    <div className="flex items-center gap-1">
                      <span>
                        {category.name}
                      </span>
                      <Link
                        href={`/c/${category.slug}`}
                        target="_blank"
                        aria-label={`Open ${category.name} in the store`}
                        title="Open in the store"
                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-brand/10 hover:text-brand"
                      >
                        <ExternalLink className="size-3.5" />
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/products?category=${category.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm text-foreground hover:text-brand"
                    >
                      <Package className="size-3.5 text-muted-foreground" />
                      <Badge variant="secondary" className="text-sm font-normal">
                        {category._count.products} products
                      </Badge>
                    </Link>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/categories/${category.id}`}
                        className={buttonVariants({ variant: "ghost", size: "icon-sm", className: "size-8" })}
                      >
                        <Edit className="size-3.5" />
                        <span className="sr-only">Edit</span>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleOpenDelete(category)}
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
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              {categoryToDelete && categoryToDelete._count.products > 0 ? (
                <span className="text-destructive font-medium block">
                  Cannot delete &ldquo;{categoryToDelete.name}&rdquo; because it has{" "}
                  {categoryToDelete._count.products} associated products. You must reassign or remove
                  those products first.
                </span>
              ) : (
                <>
                  Are you sure you want to delete category &ldquo;{categoryToDelete?.name}&rdquo;?
                  This action cannot be undone.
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
            {categoryToDelete && categoryToDelete._count.products === 0 && (
              <Button
                type="button"
                variant="destructive"
                onClick={confirmDelete}
                disabled={isPending}
              >
                {isPending ? "Deleting..." : "Delete Category"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
