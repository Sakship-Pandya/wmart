"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const MIN = 1;
const MAX = 4;
const DOUBLE_TAP_ZOOM = 2.5;

type View = { scale: number; x: number; y: number };
const RESET: View = { scale: 1, x: 0, y: 0 };

/**
 * Product photo in the enlarged view that zooms on its own:
 * - pinch (phone or trackpad), mouse wheel or Ctrl+scroll zoom the photo, not the page;
 * - drag to move a zoomed photo; double-click / double-tap toggles zoom;
 * - + / − / reset buttons for mouse and keyboard users.
 * `touch-action: none` and non-passive wheel/gesture listeners stop the browser from
 * zooming the whole page while the pointer is over the photo.
 */
export function ZoomableImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [view, setViewState] = useState<View>(RESET);
  // Latest view for event handlers that run between renders; always set together with the state.
  const viewRef = useRef<View>(RESET);
  const setView = useCallback((v: View) => {
    viewRef.current = v;
    setViewState(v);
  }, []);

  // Active pointers (fingers / mouse) for drag and pinch.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const lastTap = useRef(0);

  /** Keeps the zoomed photo from being dragged off-screen. */
  const clamp = useCallback((v: View): View => {
    const box = boxRef.current;
    if (!box) return v;
    const maxX = ((v.scale - 1) * box.clientWidth) / 2;
    const maxY = ((v.scale - 1) * box.clientHeight) / 2;
    return { scale: v.scale, x: Math.max(-maxX, Math.min(maxX, v.x)), y: Math.max(-maxY, Math.min(maxY, v.y)) };
  }, []);

  /** Zooms to `scale`, keeping the point (clientX, clientY) under the finger/cursor in place. */
  const zoomTo = useCallback(
    (scale: number, clientX?: number, clientY?: number) => {
      const box = boxRef.current;
      const prev = viewRef.current;
      const next = Math.max(MIN, Math.min(MAX, scale));
      if (!box || next === MIN) {
        setView(RESET);
        return;
      }
      const r = box.getBoundingClientRect();
      // Point relative to the box centre (the transform origin).
      const px = (clientX ?? r.left + r.width / 2) - (r.left + r.width / 2);
      const py = (clientY ?? r.top + r.height / 2) - (r.top + r.height / 2);
      const k = next / prev.scale;
      setView(clamp({ scale: next, x: px - (px - prev.x) * k, y: py - (py - prev.y) * k }));
    },
    [clamp, setView],
  );

  // Wheel / trackpad pinch (Ctrl+wheel) and Safari's gesture events must be non-passive
  // to be able to stop the page from zooming, so they are added here instead of as React props.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015));
      zoomTo(viewRef.current.scale * factor, e.clientX, e.clientY);
    };
    const stop = (e: Event) => e.preventDefault();
    box.addEventListener("wheel", onWheel, { passive: false });
    box.addEventListener("gesturestart", stop);
    box.addEventListener("gesturechange", stop);
    return () => {
      box.removeEventListener("wheel", onWheel);
      box.removeEventListener("gesturestart", stop);
      box.removeEventListener("gesturechange", stop);
    };
  }, [zoomTo]);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    // Keep receiving moves if the finger/cursor leaves the photo. Some browsers refuse capture
    // (e.g. for a pointer that already ended); zooming must keep working then too.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale: viewRef.current.scale };
    }
    // Double tap (touch) – double click is handled by onDoubleClick.
    if (e.pointerType === "touch" && pointers.current.size === 1) {
      const now = Date.now();
      if (now - lastTap.current < 300) {
        zoomTo(viewRef.current.scale > 1 ? 1 : DOUBLE_TAP_ZOOM, e.clientX, e.clientY);
        lastTap.current = 0;
      } else {
        lastTap.current = now;
      }
    }
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      zoomTo(pinch.current.scale * (dist / pinch.current.dist), (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (pointers.current.size === 1 && viewRef.current.scale > 1) {
      const v = viewRef.current;
      setView(clamp({ scale: v.scale, x: v.x + (e.clientX - prev.x), y: v.y + (e.clientY - prev.y) }));
    }
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  }

  const zoomed = view.scale > 1;
  const btn =
    "inline-flex size-9 items-center justify-center rounded-full bg-background/90 text-heading shadow-sm ring-1 ring-border transition hover:bg-muted disabled:opacity-40";

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        ref={boxRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={(e) => zoomTo(zoomed ? 1 : DOUBLE_TAP_ZOOM, e.clientX, e.clientY)}
        className={cn("absolute inset-0 touch-none select-none", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        >
          <Image src={src} alt={alt} fill sizes="90vw" draggable={false} className="pointer-events-none object-contain" />
        </div>
      </div>

      <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
        <button type="button" className={btn} onClick={() => zoomTo(view.scale / 1.5)} disabled={!zoomed} aria-label="Zoom out">
          <Minus className="size-4" />
        </button>
        <span className="min-w-12 rounded-full bg-background/90 px-2 py-1 text-center text-xs font-medium text-heading shadow-sm ring-1 ring-border" aria-live="polite">
          {Math.round(view.scale * 100)}%
        </span>
        <button type="button" className={btn} onClick={() => zoomTo(view.scale * 1.5)} disabled={view.scale >= MAX} aria-label="Zoom in">
          <Plus className="size-4" />
        </button>
        <button type="button" className={btn} onClick={() => setView(RESET)} disabled={!zoomed} aria-label="Reset zoom">
          <RotateCcw className="size-4" />
        </button>
      </div>
      {!zoomed && (
        <p className="pointer-events-none absolute bottom-3 left-3 hidden rounded-full bg-background/90 px-2.5 py-1 text-xs text-muted-foreground shadow-sm sm:block">
          Scroll or pinch to zoom · double-click to zoom in
        </p>
      )}
    </div>
  );
}
