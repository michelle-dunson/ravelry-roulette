import type { Pattern } from "@/lib/ravelry/types";
import {
  formatResultTotal,
  getPatternPhotoUrl,
  getPatternUrl,
} from "@/lib/ravelry/pattern-utils";
import styles from "./PatternCard.module.scss";

interface PatternCardProps {
  pattern: Pattern;
  selectedIndex?: number;
  total?: number;
  totalCapped?: boolean;
}

export default function PatternCard({
  pattern,
  selectedIndex,
  total,
  totalCapped = false,
}: PatternCardProps) {
  const photoUrl = getPatternPhotoUrl(pattern);
  const patternUrl = getPatternUrl(pattern);
  const authorName =
    pattern.pattern_author?.name ?? pattern.designer?.name ?? "Unknown designer";
  const craftName = pattern.craft?.name;
  const categoryName = pattern.pattern_categories?.[0]?.name;
  const weightName = pattern.yarn_weight?.name;

  return (
    <a
      href={patternUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.card}
    >
      <div className={styles.imageWrap}>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt={pattern.name} className={styles.image} />
        ) : (
          <div className={styles.placeholder}>
            <span>No photo</span>
          </div>
        )}
        {pattern.free && <span className={styles.badge}>Free</span>}
      </div>

      <div className={styles.content}>
        <h2 className={styles.name}>{pattern.name}</h2>
        <p className={styles.author}>by {authorName}</p>

        <div className={styles.meta}>
          {craftName && <span>{craftName}</span>}
          {categoryName && <span>{categoryName}</span>}
          {weightName && <span>{weightName}</span>}
        </div>

        <div className={styles.stats}>
          {pattern.rating_average != null && pattern.rating_count != null && (
            <span className={styles.rating}>
              {pattern.rating_average.toFixed(1)} · {pattern.rating_count}{" "}
              ratings
            </span>
          )}
          {pattern.projects_count != null && (
            <span>{pattern.projects_count.toLocaleString()} projects</span>
          )}
        </div>

        {selectedIndex != null && total != null && (
          <p className={styles.pick}>
            <span className={styles.pickIndex}>
              #{selectedIndex.toLocaleString()}
            </span>{" "}
            of {formatResultTotal(total, totalCapped)}
          </p>
        )}

        <p className={styles.linkHint}>View on Ravelry</p>
      </div>
    </a>
  );
}
