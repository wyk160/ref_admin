import ProgressBar from '../../components/ui/ProgressBar';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { getPromotionStatuses } from '../../hooks/usePromotion';
import styles from './Dashboard.module.scss';

export default function Dashboard() {
  const { current } = useCurrentUser();

  if (!current) {
    return (
      <div className={styles.page}>
        <p className={styles.emptyState}>프로필을 불러오는 중...</p>
      </div>
    );
  }

  const promotionStatuses = getPromotionStatuses(current);
  const currentStage = promotionStatuses.find((s) => s.isCurrentStage);
  const nextReq = currentStage?.req;

  const matchProgress = nextReq ? current.totalMatches / nextReq.minMatches : 1;
  const writtenProgress = nextReq ? current.writtenScore / nextReq.minWrittenScore : 1;
  const practicalProgress = nextReq ? current.practicalScore / nextReq.minPracticalScore : 1;

  const matchOk = nextReq ? current.totalMatches >= nextReq.minMatches : true;
  const writtenOk = nextReq ? current.writtenScore >= nextReq.minWrittenScore : true;
  const practicalOk = nextReq ? current.practicalScore >= nextReq.minPracticalScore : true;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>안녕하세요, {current.name} 심판님</h1>
        <p>
          {current.grade} · {current.region}
          {nextReq && (
            <>
              {' '}—{' '}
              <strong>{nextReq.toGrade} 승급</strong>을 향한 현황입니다
            </>
          )}
          {!nextReq && current.grade === 'D3' && ' — 최고 등급입니다'}
        </p>
      </div>

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} ${matchOk ? styles.ok : styles.warn}`}>
          <div className={styles.statLabel}>누적 경기 참여</div>
          <div className={styles.statValue}>
            {current.totalMatches}
            {nextReq && <span>/ {nextReq.minMatches}</span>}
          </div>
          <div className={styles.statSub}>
            {matchOk ? '조건 충족' : `${(nextReq?.minMatches ?? 0) - current.totalMatches}경기 부족`}
          </div>
        </div>

        <div className={`${styles.statCard} ${writtenOk ? styles.ok : styles.warn}`}>
          <div className={styles.statLabel}>필기 점수</div>
          <div className={styles.statValue}>
            {current.writtenScore}
            {nextReq && <span>/ {nextReq.minWrittenScore}</span>}
          </div>
          <div className={styles.statSub}>
            {writtenOk
              ? '조건 충족'
              : `${(nextReq?.minWrittenScore ?? 0) - current.writtenScore}점 부족`}
          </div>
        </div>

        <div className={`${styles.statCard} ${practicalOk ? styles.ok : styles.warn}`}>
          <div className={styles.statLabel}>실기 점수</div>
          <div className={styles.statValue}>
            {current.practicalScore}
            {nextReq && <span>/ {nextReq.minPracticalScore}</span>}
          </div>
          <div className={styles.statSub}>
            {practicalOk
              ? '조건 충족'
              : `${(nextReq?.minPracticalScore ?? 0) - current.practicalScore}점 부족`}
          </div>
        </div>
      </div>

      {nextReq && (
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>
              {current.grade} → {nextReq.toGrade} 승급 진행률
            </h2>
            <span className={styles.gradeChip}>{current.grade}</span>
          </div>
          <div className={styles.progressList}>
            <div className={styles.progressRow}>
              <span className={styles.progressLabel}>경기 참여 수</span>
              <ProgressBar value={matchProgress} />
            </div>
            <div className={styles.progressRow}>
              <span className={styles.progressLabel}>필기 점수</span>
              <ProgressBar value={writtenProgress} />
            </div>
            <div className={styles.progressRow}>
              <span className={styles.progressLabel}>실기 점수</span>
              <ProgressBar value={practicalProgress} />
            </div>
            {nextReq.minShadowing > 0 && (
              <div className={styles.progressRow}>
                <span className={styles.progressLabel}>섀도잉</span>
                <ProgressBar value={current.shadowingCount / nextReq.minShadowing} />
              </div>
            )}
          </div>
        </div>
      )}

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>기본 정보</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 24px' }}>
          {[
            { label: '등급', value: current.grade },
            { label: '지역', value: current.region },
            { label: '누적 경기', value: `${current.totalMatches}경기` },
            { label: '섀도잉', value: `${current.shadowingCount}회` },
          ].map(({ label, value }) => (
            <div
              key={label}
              style={{ borderBottom: '0.5px solid var(--color-border)', paddingBottom: '8px' }}
            >
              <div style={{ fontSize: '11px', color: 'var(--color-muted)', marginBottom: '2px' }}>
                {label}
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
