import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  TrendingUp,
  Settings,
} from 'lucide-react';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import styles from './Layout.module.scss';

const NAV_ITEMS = [
  { to: '/dashboard', label: '대시보드', Icon: LayoutDashboard },
  { to: '/schedule', label: '배정표', Icon: CalendarDays },
  { to: '/cbt', label: 'CBT 평가', Icon: BookOpen },
  { to: '/promotion', label: '승급 분석', Icon: TrendingUp },
];

export default function Sidebar() {
  const { current } = useCurrentUser();
  const navigate = useNavigate();

  const initials = current?.name ? current.name[0] : '?';

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        REF MASTER
        <span>KLA 심판 관리 시스템</span>
      </div>
      <div className="zebra-stripe" />

      <nav className={styles.nav}>
        <span className={styles.navLabel}>메뉴</span>
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${styles.navItem}${isActive ? ` ${styles.active}` : ''}`
            }
          >
            <Icon size={16} strokeWidth={1.8} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <button className={styles.userBtn} onClick={() => navigate('/settings')}>
          <div className={styles.avatar}>{initials}</div>
          {current && (
            <div className={styles.userInfo}>
              <strong>{current.name}</strong>
              <span>{current.grade}</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
