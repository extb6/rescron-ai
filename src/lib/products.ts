/** Product label for a position, derived from the instrument's asset class. */
export function productForCategory(category: string): string {
  if (category === "Futures") return "Futures";
  if (category === "Forex") return "Forex";
  return "Margin";
}

/** Effective max leverage per category — bonds and stocks are capped tighter. */
export function maxLeverageFor(category: string, instrumentMax: number): number {
  const cap = category === "Bonds" ? 3 : category === "Stocks" || category === "ETFs" ? 5 : instrumentMax;
  return Math.max(1, Math.min(cap, instrumentMax));
}
