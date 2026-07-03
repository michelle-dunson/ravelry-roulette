import type { Pattern, PatternPhoto } from "./types";
import { RAVELRY_RESULTS_CAP } from "./types";

export function getPatternUrl(pattern: Pattern): string {
  if (pattern.url && pattern.url.startsWith("http")) {
    return pattern.url;
  }

  if (pattern.permalink) {
    return `https://www.ravelry.com/patterns/library/${pattern.permalink}`;
  }

  return `https://www.ravelry.com/patterns/library/${pattern.id}`;
}

function photoUrl(photo: PatternPhoto | undefined): string | null {
  if (!photo) return null;
  return (
    photo.medium_url ??
    photo.square_url ??
    photo.small_url ??
    photo.thumbnail_url ??
    null
  );
}

export function formatResultTotal(total: number, totalCapped = false): string {
  if (totalCapped) {
    return `${RAVELRY_RESULTS_CAP.toLocaleString()}+`;
  }
  return total.toLocaleString();
}

export function getPatternPhotoUrl(pattern: Pattern): string | null {
  return (
    photoUrl(pattern.first_photo) ??
    photoUrl(pattern.photos?.[0]) ??
    null
  );
}
