"use client";

import { useEffect, useState } from "react";
import type { FilterOption, SearchFilters } from "@/lib/ravelry/types";
import {
  AVAILABILITY_OPTIONS,
  CRAFT_OPTIONS,
  FIT_OPTIONS,
  SORT_OPTIONS,
} from "@/lib/ravelry/types";
import styles from "./SearchFilters.module.scss";

interface SearchFiltersProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  disabled?: boolean;
}

function FilterSelect({
  id,
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        {options.map((opt, index) => (
          <option key={`${id}-${opt.value || "any"}-${index}`} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function SearchFiltersPanel({
  filters,
  onChange,
  disabled = false,
}: SearchFiltersProps) {
  const [expanded, setExpanded] = useState(true);
  const [categories, setCategories] = useState<FilterOption[]>([
    { value: "", label: "Any category" },
  ]);
  const [yarnWeights, setYarnWeights] = useState<FilterOption[]>([
    { value: "", label: "Any weight" },
  ]);

  useEffect(() => {
    async function loadReferenceData() {
      try {
        const [catRes, weightRes] = await Promise.all([
          fetch("/api/reference/categories"),
          fetch("/api/reference/yarn-weights"),
        ]);

        if (catRes.ok) {
          setCategories(await catRes.json());
        }
        if (weightRes.ok) {
          setYarnWeights(await weightRes.json());
        }
      } catch {
        // Keep default options on failure
      }
    }

    loadReferenceData();
  }, []);

  const update = (key: keyof SearchFilters, value: string) => {
    onChange({ ...filters, [key]: value || undefined });
  };

  return (
    <section className={styles.panel} aria-label="Search filters">
      <div className={styles.header}>
        <span className={styles.heading}>Refine your search</span>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          {expanded ? "Hide" : "Show"}
          <span className={styles.chevron} data-expanded={expanded}>
            ▾
          </span>
        </button>
      </div>

      {expanded && (
        <div className={styles.grid}>
          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="query">Search for</label>
            <input
              id="query"
              type="text"
              placeholder="hat, socks, shawl…"
              value={filters.query ?? ""}
              onChange={(e) => update("query", e.target.value)}
              disabled={disabled}
            />
          </div>

          <FilterSelect
            id="craft"
            label="Craft"
            value={filters.craft ?? ""}
            options={CRAFT_OPTIONS}
            onChange={(v) => update("craft", v)}
            disabled={disabled}
          />

          <FilterSelect
            id="pc"
            label="Category"
            value={filters.pc ?? ""}
            options={categories}
            onChange={(v) => update("pc", v)}
            disabled={disabled}
          />

          <FilterSelect
            id="fit"
            label="Size / fit"
            value={filters.fit ?? ""}
            options={FIT_OPTIONS}
            onChange={(v) => update("fit", v)}
            disabled={disabled}
          />

          <FilterSelect
            id="weight"
            label="Yarn weight"
            value={filters.weight ?? ""}
            options={yarnWeights}
            onChange={(v) => update("weight", v)}
            disabled={disabled}
          />

          <FilterSelect
            id="availability"
            label="Availability"
            value={filters.availability ?? ""}
            options={AVAILABILITY_OPTIONS}
            onChange={(v) => update("availability", v)}
            disabled={disabled}
          />

          <FilterSelect
            id="sort"
            label="Sort by"
            value={filters.sort ?? ""}
            options={SORT_OPTIONS}
            onChange={(v) => update("sort", v)}
            disabled={disabled}
          />
        </div>
      )}
    </section>
  );
}
