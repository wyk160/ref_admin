import { useCurrentUser } from '../../hooks/useCurrentUser';
import styles from './Settings.module.scss';

export default function Settings() {
  const { current, setUser, referees } = useCurrentUser();

  const isAdmin = current?.isAdmin ?? false;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>설정</h1>
        <p>프로필 및 시스템 설정</p>
      </div>

      {/* Profile */}
      {current && (
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>내 프로필</h2>
          </div>
          <div className={styles.sectionBody}>
            <div className={styles.profileGrid}>
              <div className={styles.field}>
                <label>이름</label>
                <div className={styles.value}>{current.name}</div>
              </div>
              <div className={styles.field}>
                <label>등급</label>
                <div className={styles.value}>
                  <span className={styles.gradeBadge}>{current.grade}</span>
                </div>
              </div>
              <div className={styles.field}>
                <label>지역</label>
                <div className={styles.value}>{current.region}</div>
              </div>
              <div className={styles.field}>
                <label>누적 경기</label>
                <div className={styles.value}>{current.totalMatches}경기</div>
              </div>
              <div className={styles.field}>
                <label>필기 점수</label>
                <div className={styles.value}>{current.writtenScore}점</div>
              </div>
              <div className={styles.field}>
                <label>실기 점수</label>
                <div className={styles.value}>{current.practicalScore}점</div>
              </div>
              <div className={styles.field}>
                <label>섀도잉</label>
                <div className={styles.value}>{current.shadowingCount}회</div>
              </div>
              <div className={styles.field}>
                <label>권한</label>
                <div className={styles.value}>
                  {current.isAdmin ? (
                    <span className={styles.adminBadge}>관리자</span>
                  ) : (
                    '일반 심판'
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User switch */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>계정 전환 (개발용)</h2>
        </div>
        <div className={styles.sectionBody}>
          <div className={styles.userList}>
            {referees.map((r) => (
              <div
                key={r.id}
                className={`${styles.userRow}${current?.id === r.id ? ` ${styles.active}` : ''}`}
                onClick={() => setUser(r.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setUser(r.id)}
              >
                <div>
                  <div className={styles.userName}>{r.name}</div>
                  <div className={styles.userMeta}>
                    {r.grade} · {r.region}
                    {r.isAdmin && ' · 관리자'}
                  </div>
                </div>
                {current?.id === r.id && <div className={styles.activeDot} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Admin panel */}
      {isAdmin && (
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>심판 명부 (관리자)</h2>
          </div>
          <div className={styles.sectionBody} style={{ padding: '0 0 4px' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>이름</th>
                  <th className={styles.th}>등급</th>
                  <th className={styles.th}>지역</th>
                  <th className={styles.th}>경기</th>
                  <th className={styles.th}>필기</th>
                  <th className={styles.th}>실기</th>
                  <th className={styles.th}>권한</th>
                </tr>
              </thead>
              <tbody>
                {referees.map((r) => (
                  <tr key={r.id}>
                    <td className={styles.td}>{r.name}</td>
                    <td className={styles.td}>
                      <span className={styles.gradeBadge}>{r.grade}</span>
                    </td>
                    <td className={styles.td}>{r.region}</td>
                    <td className={styles.td}>{r.totalMatches}</td>
                    <td className={styles.td}>{r.writtenScore}</td>
                    <td className={styles.td}>{r.practicalScore}</td>
                    <td className={styles.td}>
                      {r.isAdmin && <span className={styles.adminBadge}>관리자</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
