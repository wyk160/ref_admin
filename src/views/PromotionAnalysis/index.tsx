import { Check, AlertTriangle, Lock } from 'lucide-react';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { getPromotionStatuses } from '../../hooks/usePromotion';
import styles from './PromotionAnalysis.module.scss';

export default function PromotionAnalysis() {
  const { current } = useCurrentUser();

  if (!current) {
    return <div className={styles.page}><p>프로필을 불러오는 중...</p></div>;
  }

  const statuses = getPromotionStatuses(current);

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>승급 분석</h1>
        <p>
          {current.name} 심판 · 현재 등급: <strong>{current.grade}</strong>
        </p>
      </div>

      <div className={styles.grid}>
        {statuses.map(({ req, checks, allMet, isCurrentStage, isPastStage }) => {
          let cardClass = styles.card;
          let chipClass = styles.statusChip;
          let chipLabel = '';

          if (isPastStage) {
            cardClass += ` ${styles.past}`;
            chipClass += ` ${styles.done}`;
            chipLabel = '달성';
          } else if (isCurrentStage) {
            cardClass += ` ${styles.current}`;
            chipClass += ` ${styles.current}`;
            chipLabel = '진행 중';
          } else {
            chipClass += ` ${styles.locked}`;
            chipLabel = '잠김';
          }

          return (
            <div key={`${req.fromGrade}-${req.toGrade}`} className={cardClass}>
              <div className={styles.cardHeader}>
                <span className={styles.gradeLabel}>
                  {req.fromGrade}
                  <span className={styles.gradeArrow}> → </span>
                  {req.toGrade}
                </span>
                <span className={chipClass}>{chipLabel}</span>
              </div>

              <div className={styles.checks}>
                {checks.map((c) => {
                  let iconClass = styles.checkIcon;
                  let Icon = Check;

                  if (isPastStage || isCurrentStage) {
                    iconClass += c.met ? ` ${styles.met}` : ` ${styles.unmet}`;
                    Icon = c.met ? Check : AlertTriangle;
                  } else {
                    iconClass += ` ${styles.locked}`;
                    Icon = Lock;
                  }

                  const valueStr =
                    typeof c.current === 'boolean'
                      ? c.met ? '완료' : '미완료'
                      : `${c.current} / ${c.required}`;

                  return (
                    <div key={c.label} className={styles.checkRow}>
                      <span className={iconClass}>
                        <Icon size={11} strokeWidth={2.5} />
                      </span>
                      <span className={styles.checkLabel}>{c.label}</span>
                      {!isPastStage && (
                        <span className={styles.checkValue}>{valueStr}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {allMet && isCurrentStage && (
                <div className={styles.allMetBanner}>모든 조건 충족 — 승급 신청 가능</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
