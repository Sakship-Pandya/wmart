// What customers see about stock: a friendly phrase instead of the exact unit count.
// (Admin pages still show exact numbers.) Safe to use in client components.

export type StockLabel = { text: string; tone: "ok" | "low" | "out" };

export function stockLabel(stock: number): StockLabel {
  if (stock <= 0) return { text: "Out of stock", tone: "out" };
  if (stock <= 3) return { text: "Almost gone – order soon", tone: "low" };
  if (stock <= 10) return { text: "Selling fast", tone: "low" };
  return { text: "In stock, ready to ship", tone: "ok" };
}
