/** Effective price recording: needs the history on too (ADR-0040). */
export function pricesOn(family: { pricesEnabled: boolean; historyEnabled: boolean }): boolean {
  return family.pricesEnabled && family.historyEnabled
}
