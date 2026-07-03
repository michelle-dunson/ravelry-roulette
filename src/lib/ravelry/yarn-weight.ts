/** Convert a Ravelry yarn weight name to the search API slug (e.g. "Super Bulky" → "super-bulky"). */
export function yarnWeightToSlug(name: string): string {
  return name
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

/** Normalize a weight filter value — handles legacy label values like "DK (11 wpi)". */
export function normalizeWeightFilter(weight: string): string {
  if (/^[a-z0-9-]+$/.test(weight)) return weight;
  return yarnWeightToSlug(weight);
}
