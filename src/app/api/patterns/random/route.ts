import { NextResponse } from "next/server";
import { pickRandomPattern, RavelryApiError } from "@/lib/ravelry/client";
import type { SearchFilters } from "@/lib/ravelry/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      filters?: SearchFilters;
      total?: number;
    };

    const filters = body.filters ?? {};
    const result = await pickRandomPattern(filters, body.total);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof RavelryApiError) {
      console.error("Random pattern API error:", error.message);
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Random pattern error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
