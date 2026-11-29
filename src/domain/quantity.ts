/** Accepts "1,5" or "1.5"; returns null unless the value is in (0, 9999]. */
export function parseQuantity(text: string): number | null {
  const t = text.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(t)) return null
  const n = Number(t)
  return n > 0 && n <= 9999 ? n : null
}
