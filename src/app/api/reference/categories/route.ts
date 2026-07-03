import { NextResponse } from "next/server";
import { getPatternCategories, RavelryApiError } from "@/lib/ravelry/client";
import {
  extractCategoryRoots,
  flattenCategoryTree,
} from "@/lib/ravelry/categories";

export async function GET() {
  try {
    const data = await getPatternCategories();
    const roots = extractCategoryRoots(data.pattern_categories);
    const categories = flattenCategoryTree(roots).sort((a, b) =>
      a.label.localeCompare(b.label),
    );

    return NextResponse.json([
      { value: "", label: "Any category" },
      ...categories,
    ]);
  } catch (error) {
    if (error instanceof RavelryApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Categories fetch error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
