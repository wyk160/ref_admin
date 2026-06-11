import { Check, Clock, FileText } from 'lucide-react';
import styles from './StatusBadge.module.scss';
import type { MatchStatus } from '../../types';

interface Props {
  status: MatchStatus;
}

const CONFIG = {
  done: { Icon: Check, label: '완료' },
  pending: { Icon: Clock, label: '확정' },
  draft: { Icon: FileText, label: '임시' },
} as const;

export default function StatusBadge({ status }: Props) {
  const { Icon, label } = CONFIG[status];
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      <Icon size={11} strokeWidth={2.5} />
      {label}
    </span>
  );
}
