"use client";

import { useCallback, useState } from "react";
import SearchFiltersPanel from "@/components/SearchFilters/SearchFilters";
import RouletteWheel from "@/components/RouletteWheel/RouletteWheel";
import PatternCard from "@/components/PatternCard/PatternCard";
import EmptyResults from "@/components/EmptyResults/EmptyResults";
import type {
  Pattern,
  RandomPatternResult,
  SearchFilters,
} from "@/lib/ravelry/types";
import styles from "./page.module.scss";

type AppPhase = "home" | "spinning" | "result";

const SPIN_DURATION_MS = 3200;

export default function HomePage() {
  const [phase, setPhase] = useState<AppPhase>("home");
  const [filters, setFilters] = useState<SearchFilters>({});
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [totalCapped, setTotalCapped] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchRandomPattern = useCallback(
    async (useExistingTotal = false) => {
      const response = await fetch("/api/patterns/random", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filters,
          ...(useExistingTotal && total != null
            ? { total, totalCapped }
            : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to fetch pattern");
      }

      return data as RandomPatternResult;
    },
    [filters, total, totalCapped],
  );

  const handleSpin = async () => {
    setError(null);
    setLoading(true);
    setPhase("spinning");

    const spinPromise = new Promise<void>((resolve) =>
      setTimeout(resolve, SPIN_DURATION_MS),
    );

    try {
      const [result] = await Promise.all([
        fetchRandomPattern(false),
        spinPromise,
      ]);

      setPattern(result.pattern);
      setTotal(result.total);
      setTotalCapped(result.totalCapped);
      setSelectedIndex(result.selectedIndex);
      setPhase("result");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      setPhase("home");
    } finally {
      setLoading(false);
    }
  };

  const handleSpinAgain = async () => {
    if (total == null) return;

    setError(null);
    setLoading(true);
    setPhase("spinning");

    const spinPromise = new Promise<void>((resolve) =>
      setTimeout(resolve, SPIN_DURATION_MS),
    );

    try {
      const [result] = await Promise.all([
        fetchRandomPattern(true),
        spinPromise,
      ]);

      setPattern(result.pattern);
      setSelectedIndex(result.selectedIndex);
      setTotalCapped(result.totalCapped);
      setPhase("result");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      setPhase("result");
    } finally {
      setLoading(false);
    }
  };

  const handleStartOver = () => {
    setPhase("home");
    setFilters({});
    setPattern(null);
    setTotal(null);
    setTotalCapped(false);
    setSelectedIndex(null);
    setError(null);
  };

  const isHome = phase === "home";
  const isSpinning = phase === "spinning";
  const isResult = phase === "result";

  return (
    <div className={styles.page} data-phase={phase}>
      {isSpinning && (
        <div className={styles.spinOverlay} aria-hidden="true">
          <div className={styles.spinGlow} />
          <RouletteWheel size="large" spinning />
        </div>
      )}

      <header className={styles.header}>
        <h1 className={styles.title}>Ravelry Roulette</h1>
        <p className={styles.subtitle}>
          Let chance decide your next cast on
        </p>
      </header>

      <main className={styles.main}>
        <div className={styles.heroGrid}>
          {isHome && (
            <div className={styles.wheelStage}>
              <div className={styles.wheelGlow} aria-hidden="true" />
              <RouletteWheel size="hero" spinning={false} />
            </div>
          )}

          {isHome && (
            <>
              <div className={styles.ctaStage}>
                <button
                  type="button"
                  className={styles.spinButton}
                  onClick={handleSpin}
                  disabled={loading}
                >
                  Spin the wheel
                </button>
              </div>

              <div className={styles.filtersStage}>
                <SearchFiltersPanel
                  filters={filters}
                  onChange={setFilters}
                  disabled={loading}
                />
                {error && (
                  <EmptyResults
                    message={error}
                    onDismiss={() => setError(null)}
                  />
                )}
              </div>
            </>
          )}

          {isResult && pattern && (
            <div className={styles.resultStage}>
              <PatternCard
                pattern={pattern}
                selectedIndex={selectedIndex ?? undefined}
                total={total ?? undefined}
                totalCapped={totalCapped}
              />

              {error && <EmptyResults message={error} />}

              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.spinButton}
                  onClick={handleSpinAgain}
                  disabled={loading}
                >
                  Spin again
                </button>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={handleStartOver}
                  disabled={loading}
                >
                  Start over
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className={styles.footer}>
        <p>Powered by the Ravelry API</p>
      </footer>
    </div>
  );
}
