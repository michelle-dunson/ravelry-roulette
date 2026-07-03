import { NextResponse } from "next/server";
import { searchPatterns, RavelryApiError } from "@/lib/ravelry/client";
import type { SearchFilters } from "@/lib/ravelry/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      filters?: SearchFilters;
      page?: number;
      page_size?: number;
    };

    const filters = body.filters ?? {};
    const result = await searchPatterns(filters, body.page ?? 1, body.page_size ?? 1);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof RavelryApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Pattern search error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
