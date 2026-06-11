import styles from './ProgressBar.module.scss';

interface Props {
  value: number;
  label?: string;
}

export default function ProgressBar({ value, label }: Props) {
  const pct = Math.min(1, Math.max(0, value)) * 100;
  return (
    <div className={styles.container}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
