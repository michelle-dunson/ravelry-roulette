export interface SearchFilters {
  query?: string;
  craft?: string;
  pc?: string;
  fit?: string;
  weight?: string;
  availability?: string;
  sort?: string;
}

export interface PatternAuthor {
  id?: number;
  name?: string;
  permalink?: string;
}

export interface PatternPhoto {
  id?: number;
  medium_url?: string;
  small_url?: string;
  thumbnail_url?: string;
  square_url?: string;
}

export interface Pattern {
  id: number;
  name: string;
  permalink?: string;
  url?: string;
  free?: boolean;
  favorites_count?: number;
  projects_count?: number;
  rating_average?: number;
  rating_count?: number;
  pattern_author?: PatternAuthor;
  designer?: PatternAuthor;
  craft?: { name?: string; permalink?: string };
  pattern_categories?: Array<{ name?: string; permalink?: string }>;
  yarn_weight?: { name?: string; permalink?: string };
  photos?: PatternPhoto[];
  first_photo?: PatternPhoto;
}

export interface PatternShowResponse {
  pattern: Pattern;
}

export interface Paginator {
  page: number;
  page_count: number;
  page_size: number;
  results: number;
}

export interface PatternSearchResponse {
  patterns: Pattern[];
  paginator: Paginator;
}

export interface PatternCategory {
  id: number;
  name?: string;
  permalink?: string;
  parent?: PatternCategory;
  children?: PatternCategory[];
}

export interface PatternCategoriesResponse {
  pattern_categories: PatternCategory | PatternCategory[];
}

export interface YarnWeight {
  id: number;
  name: string;
  permalink: string;
  wpi?: string;
}

export interface YarnWeightsResponse {
  yarn_weights: YarnWeight[];
}

export interface RandomPatternResult {
  pattern: Pattern;
  total: number;
  selectedIndex: number;
  totalCapped: boolean;
}

/** Ravelry reports at most this many results in search paginator. */
export const RAVELRY_RESULTS_CAP = 100_000;

export interface FilterOption {
  value: string;
  label: string;
}

export const CRAFT_OPTIONS: FilterOption[] = [
  { value: "", label: "Any craft" },
  { value: "knitting", label: "Knitting" },
  { value: "crochet", label: "Crochet" },
  { value: "loom-knitting", label: "Loom knitting" },
  { value: "machine-knitting", label: "Machine knitting" },
  { value: "weaving", label: "Weaving" },
];

export const FIT_OPTIONS: FilterOption[] = [
  { value: "", label: "Any size" },
  { value: "baby", label: "Baby" },
  { value: "child", label: "Child" },
  { value: "teen", label: "Teen" },
  { value: "adult", label: "Adult" },
  { value: "plus-size", label: "Plus size" },
  { value: "pet", label: "Pet" },
  { value: "doll", label: "Doll" },
];

export const AVAILABILITY_OPTIONS: FilterOption[] = [
  { value: "", label: "Any availability" },
  { value: "free", label: "Free" },
  { value: "purchasable", label: "Purchasable" },
  { value: "ravelry-download", label: "Ravelry download" },
  { value: "online-free", label: "Online free" },
];

export const SORT_OPTIONS: FilterOption[] = [
  { value: "", label: "Best match" },
  { value: "popularity", label: "Popularity" },
  { value: "rating", label: "Rating" },
  { value: "projects", label: "Projects" },
  { value: "name", label: "Name" },
  { value: "queued", label: "Queued" },
  { value: "favorites", label: "Favorites" },
];
