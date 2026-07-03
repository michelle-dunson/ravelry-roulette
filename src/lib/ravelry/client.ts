import { indexToPageAndOffset, PAGE_SIZE, pickRandomIndex } from "./random";
import type {
  PatternCategoriesResponse,
  PatternSearchResponse,
  PatternShowResponse,
  RandomPatternResult,
  SearchFilters,
  YarnWeightsResponse,
} from "./types";
import { RAVELRY_RESULTS_CAP } from "./types";
import { normalizeWeightFilter } from "./yarn-weight";

const RAVELRY_BASE = "https://api.ravelry.com";
const MAX_PICK_ATTEMPTS = 5;

function isRetryableError(error: unknown): boolean {
  if (error instanceof RavelryApiError) {
    return error.status >= 500 || error.status === 429;
  }
  return false;
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export class RavelryApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "RavelryApiError";
  }
}

function getCredentials() {
  const username = process.env.RAVELRY_USERNAME;
  const apiKey = process.env.RAVELRY_API_KEY;

  if (!username || !apiKey) {
    throw new RavelryApiError("Ravelry API credentials are not configured", 500);
  }

  return { username, apiKey };
}

function buildSearchParams(
  filters: SearchFilters,
  pagination: { page?: number; page_size?: number } = {},
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.query) params.set("query", filters.query);
  if (filters.craft) params.set("craft", filters.craft);
  if (filters.pc) params.set("pc", filters.pc);
  if (filters.fit) params.set("fit", filters.fit);
  if (filters.weight) params.set("weight", normalizeWeightFilter(filters.weight));
  if (filters.availability) params.set("availability", filters.availability);
  if (filters.sort) params.set("sort", filters.sort);

  if (pagination.page) params.set("page", String(pagination.page));
  if (pagination.page_size) params.set("page_size", String(pagination.page_size));

  return params;
}

async function ravelryFetch<T>(path: string, params?: URLSearchParams): Promise<T> {
  const { username, apiKey } = getCredentials();
  const url = new URL(`${RAVELRY_BASE}${path}`);
  if (params) {
    params.forEach((value, key) => url.searchParams.set(key, value));
  }

  const auth = Buffer.from(`${username}:${apiKey}`).toString("base64");

  const isReferenceData =
    path.startsWith("/pattern_categories/") || path.startsWith("/yarn_weights");

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: "application/json",
    },
    ...(isReferenceData ? { next: { revalidate: 86400 } } : { cache: "no-store" }),
  });

  if (response.status === 429 || response.status >= 500) {
    await sleep(response.status === 429 ? 1000 : 400);
    const retry = await fetch(url.toString(), {
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (retry.ok) {
      return retry.json() as Promise<T>;
    }
    if (retry.status === 429) {
      throw new RavelryApiError("Ravelry is busy, please try again", 429);
    }
  }

  if (response.status === 401) {
    throw new RavelryApiError("API credentials invalid", 401);
  }

  if (!response.ok) {
    console.error(`Ravelry API ${response.status} for ${url.pathname}${url.search}`);
    throw new RavelryApiError(`Ravelry API error: ${response.statusText}`, response.status);
  }

  return response.json() as Promise<T>;
}

export async function searchPatterns(
  filters: SearchFilters,
  page = 1,
  pageSize = PAGE_SIZE,
): Promise<PatternSearchResponse> {
  const params = buildSearchParams(filters, { page, page_size: pageSize });
  return ravelryFetch<PatternSearchResponse>("/patterns/search.json", params);
}

export async function getPatternCategories(): Promise<PatternCategoriesResponse> {
  return ravelryFetch<PatternCategoriesResponse>("/pattern_categories/list.json");
}

export async function getYarnWeights(): Promise<YarnWeightsResponse> {
  return ravelryFetch<YarnWeightsResponse>("/yarn_weights.json");
}

export async function getPatternById(id: number): Promise<PatternShowResponse> {
  return ravelryFetch<PatternShowResponse>(`/patterns/${id}.json`);
}

async function fetchSearchResultAtIndex(
  filters: SearchFilters,
  selectedIndex: number,
) {
  try {
    const direct = await searchPatterns(filters, selectedIndex, 1);
    const result = direct.patterns?.[0];
    if (result?.id) return result;
  } catch (error) {
    if (!isRetryableError(error)) throw error;
  }

  const { page, offset } = indexToPageAndOffset(selectedIndex);
  const paged = await searchPatterns(filters, page, PAGE_SIZE);
  const result = paged.patterns?.[offset];
  if (result?.id) return result;

  throw new RavelryApiError("Could not retrieve the selected pattern", 500);
}

export async function pickRandomPattern(
  filters: SearchFilters,
  knownTotal?: number,
): Promise<RandomPatternResult> {
  let total =
    knownTotal != null ? Math.floor(Number(knownTotal)) : undefined;

  if (total != null && (!Number.isFinite(total) || total < 0)) {
    throw new RavelryApiError("Invalid result count for random selection", 500);
  }

  if (total === undefined) {
    const countResponse = await searchPatterns(filters, 1, 1);
    const results = countResponse.paginator?.results;

    if (results == null) {
      throw new RavelryApiError("Unexpected API response from Ravelry search", 500);
    }

    total = Math.floor(Number(results));
    if (!Number.isFinite(total) || total < 0) {
      throw new RavelryApiError("Unexpected result count from Ravelry search", 500);
    }
  }

  if (total === 0) {
    throw new RavelryApiError("No patterns match your search", 404);
  }

  const totalCapped = total >= RAVELRY_RESULTS_CAP;
  let lastError: unknown;

  for (let attempt = 0; attempt < MAX_PICK_ATTEMPTS; attempt++) {
    try {
      const selectedIndex = pickRandomIndex(total);
      const searchResult = await fetchSearchResultAtIndex(filters, selectedIndex);
      const { pattern } = await getPatternById(searchResult.id);

      if (!pattern) {
        throw new RavelryApiError("Could not retrieve pattern details", 500);
      }

      return { pattern, total, selectedIndex, totalCapped };
    } catch (error) {
      lastError = error;
      if (!isRetryableError(error) || attempt === MAX_PICK_ATTEMPTS - 1) {
        throw error;
      }
      await sleep(300 * (attempt + 1));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new RavelryApiError("Could not retrieve a pattern after several attempts", 500);
}
