import { NextResponse } from "next/server";
import { getYarnWeights, RavelryApiError } from "@/lib/ravelry/client";
import { yarnWeightToSlug } from "@/lib/ravelry/yarn-weight";

const EXCLUDED_WEIGHTS = new Set(["any-gauge"]);

export async function GET() {
  try {
    const data = await getYarnWeights();
    const weights = (data.yarn_weights ?? [])
      .map((weight) => {
        const slug = yarnWeightToSlug(weight.name);
        return {
          value: slug,
          label: weight.wpi ? `${weight.name} (${weight.wpi} wpi)` : weight.name,
        };
      })
      .filter((weight) => weight.value && !EXCLUDED_WEIGHTS.has(weight.value));

    return NextResponse.json([{ value: "", label: "Any weight" }, ...weights]);
  } catch (error) {
    if (error instanceof RavelryApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Yarn weights fetch error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
