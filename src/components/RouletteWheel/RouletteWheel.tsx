"use client";

import styles from "./RouletteWheel.module.scss";

interface RouletteWheelProps {
  size?: "small" | "hero" | "large";
  spinning?: boolean;
}

export default function RouletteWheel({
  size = "hero",
  spinning = false,
}: RouletteWheelProps) {
  return (
    <div
      className={styles.wrapper}
      data-size={size}
      data-spinning={spinning}
      aria-hidden="true"
    >
      <div className={styles.outerRing} />
      <div className={styles.wheel}>
        <div className={styles.segments} />
        <div className={styles.innerRing} />
        <div className={styles.hub} />
      </div>
      <div className={styles.pointer} />
    </div>
  );
}
