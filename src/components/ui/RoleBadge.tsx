import styles from './RoleBadge.module.scss';
import type { MatchRole } from '../../types';

interface Props {
  role: MatchRole;
  name?: string;
}

const roleClass: Record<MatchRole, string> = {
  '주심': styles.lead,
  '부심': styles.trail,
  CBO: styles.cbo,
  '섀도잉': styles.shadow,
  Table: styles.table,
};

export default function RoleBadge({ role, name }: Props) {
  return (
    <span className={`${styles.badge} ${roleClass[role]}`}>
      {role}
      {name ? ` · ${name}` : ''}
    </span>
  );
}
