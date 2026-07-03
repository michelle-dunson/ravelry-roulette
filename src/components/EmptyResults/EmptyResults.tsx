import styles from "./EmptyResults.module.scss";

interface EmptyResultsProps {
  message: string;
  onDismiss?: () => void;
}

export default function EmptyResults({ message, onDismiss }: EmptyResultsProps) {
  return (
    <div className={styles.empty} role="alert">
      <p>{message}</p>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className={styles.button}>
          Try again
        </button>
      )}
    </div>
  );
}
