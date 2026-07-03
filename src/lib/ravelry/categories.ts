import type { FilterOption, PatternCategory } from "./types";

export function flattenCategoryTree(
  categories: PatternCategory[] | undefined,
  prefix = "",
): FilterOption[] {
  if (!categories?.length) return [];

  const options: FilterOption[] = [];

  for (const category of categories) {
    const name = category.name ?? category.permalink ?? String(category.id);
    const label = prefix ? `${prefix} › ${name}` : name;

    if (category.permalink) {
      options.push({ value: category.permalink, label });
    }

    if (category.children?.length) {
      options.push(...flattenCategoryTree(category.children, label));
    }
  }

  return options;
}

export function extractCategoryRoots(
  patternCategories: PatternCategory | PatternCategory[] | undefined,
): PatternCategory[] {
  if (!patternCategories) return [];
  if (Array.isArray(patternCategories)) return patternCategories;

  if (patternCategories.children?.length) {
    return patternCategories.children;
  }

  return [patternCategories];
}
