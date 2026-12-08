"use client";

import { useCallback, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Red confirm button for deleting / cancelling. */
  destructive?: boolean;
};

/**
 * Drop-in for window.confirm() that matches the admin's glass dialogs.
 *   const { confirm, confirmDialog } = useConfirm();
 *   if (!(await confirm({ title: "Delete?" }))) return;
 *   ...render {confirmDialog} somewhere in the component.
 * Esc, the ✕ and clicking outside all count as "No"; focus starts on Cancel, like the browser's box.
 */
export function useConfirm() {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    resolver.current?.(false);
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const finish = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOptions(null);
  };

  const confirmDialog = (
    <Dialog open={options !== null} onOpenChange={(open) => !open && finish(false)}>
      <DialogContent className="sm:max-w-md" initialFocus={cancelRef}>
        <DialogHeader className="flex-row items-start gap-3">
          {options?.destructive && (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle className="size-4" />
            </span>
          )}
          <div className="space-y-1.5">
            <DialogTitle>{options?.title}</DialogTitle>
            {options?.description && <DialogDescription>{options.description}</DialogDescription>}
          </div>
        </DialogHeader>
        <DialogFooter>
          <Button ref={cancelRef} type="button" variant="outline" onClick={() => finish(false)}>
            {options?.cancelLabel ?? "Cancel"}
          </Button>
          <Button type="button" variant={options?.destructive ? "destructive" : "default"} onClick={() => finish(true)}>
            {options?.confirmLabel ?? "OK"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return { confirm, confirmDialog };
}
