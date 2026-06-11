import { useState, useEffect, useCallback } from 'react';
import { MOCK_EXAM_QUESTIONS } from '../../data/mock';
import styles from './CBT.module.scss';

const DURATION = 40 * 60; // seconds
const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

function formatTime(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

type Phase = 'idle' | 'ongoing' | 'done';

export default function CBT() {
  const questions = MOCK_EXAM_QUESTIONS;

  const [phase, setPhase] = useState<Phase>('idle');
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));
  const [score, setScore] = useState(0);
  const [showReview, setShowReview] = useState(false);

  const submit = useCallback(() => {
    const correct = answers.filter((a, i) => a === questions[i].answer).length;
    const pct = Math.round((correct / questions.length) * 100);
    setScore(pct);
    setPhase('done');
  }, [answers, questions]);

  useEffect(() => {
    if (phase !== 'ongoing') return;
    if (timeLeft <= 0) {
      submit();
      return;
    }
    const t = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(t);
  }, [phase, timeLeft, submit]);

  const start = () => {
    setPhase('ongoing');
    setTimeLeft(DURATION);
    setAnswers(new Array(questions.length).fill(null));
    setCurrent(0);
    setShowReview(false);
  };

  const pick = (idx: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = idx;
      return next;
    });
  };

  const answered = answers.filter((a) => a !== null).length;

  if (phase === 'idle') {
    return (
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <h1>CBT 평가 센터</h1>
          <p>KLA 심판 필기 시험 — {questions.length}문항 / 40분</p>
        </div>
        <div className={styles.resultCard} style={{ marginTop: 40 }}>
          <h2>시험 준비</h2>
          <div style={{ fontSize: 13, color: 'var(--color-muted)', margin: '12px 0 24px', lineHeight: 1.8 }}>
            총 {questions.length}문항<br />
            제한 시간 40분<br />
            종료 시 즉시 채점
          </div>
          <button className={styles.submitBtn} onClick={start}>
            시험 시작
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <h1>CBT 평가 센터</h1>
          <p>시험 결과</p>
        </div>
        <div className={styles.resultCard} style={{ marginTop: 40 }}>
          <h2>채점 완료</h2>
          <div className={styles.scoreDisplay}>{score}점</div>
          <div className={styles.scoreLabel}>
            {questions.length}문항 중 {Math.round((score / 100) * questions.length)}개 정답
          </div>
          {score >= 70 ? (
            <div style={{ color: 'var(--color-success)', fontWeight: 600, marginBottom: 20 }}>합격 ✓</div>
          ) : (
            <div style={{ color: 'var(--color-danger)', fontWeight: 600, marginBottom: 20 }}>불합격 — 70점 이상 필요</div>
          )}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button className={styles.navBtn} onClick={() => { setPhase('done'); setShowReview(true); }} style={{ marginRight: 4 }}>
              오답 보기
            </button>
            <button className={styles.retryBtn} onClick={start}>다시 시험</button>
          </div>
        </div>

        {showReview && (
          <div style={{ marginTop: 24 }}>
            {questions.map((q, i) => {
              const userAns = answers[i];
              const correct = userAns === q.answer;
              return (
                <div key={q.id} className={styles.questionCard} style={{ marginBottom: 12 }}>
                  <div className={styles.qMeta}>
                    <span className={styles.qNum}>Q{i + 1}</span>
                    {correct ? (
                      <span style={{ fontSize: 11, color: 'var(--color-success)', fontWeight: 600 }}>정답</span>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--color-danger)', fontWeight: 600 }}>오답</span>
                    )}
                  </div>
                  <p className={styles.qText}>{q.question}</p>
                  <div className={styles.options}>
                    {q.options.map((opt, oi) => {
                      let cls = styles.option;
                      if (oi === q.answer) cls += ` ${styles.correct}`;
                      else if (oi === userAns && !correct) cls += ` ${styles.wrong}`;
                      return (
                        <div key={oi} className={cls}>
                          <span className={styles.optionKey}>{OPTION_LABELS[oi]}</span>
                          <span className={styles.optionText}>{opt}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const q = questions[current];
  const userAns = answers[current];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>CBT 평가 센터</h1>
        <p>답안을 선택한 뒤 다음 문항으로 이동하세요</p>
      </div>

      <div className={styles.examLayout}>
        {/* Left panel */}
        <div className={styles.leftPanel}>
          <div className={styles.timerCard}>
            <div className={styles.timerLabel}>남은 시간</div>
            <div className={`${styles.timer}${timeLeft < 300 ? ` ${styles.warning}` : ''}`}>
              {formatTime(timeLeft)}
            </div>
          </div>

          <div className={styles.navCard}>
            <div className={styles.navTitle}>
              {answered}/{questions.length} 완료
            </div>
            <div className={styles.navGrid}>
              {questions.map((_, i) => {
                let cls = styles.navDot;
                if (i === current) cls += ` ${styles.current}`;
                else if (answers[i] !== null) cls += ` ${styles.answered}`;
                return (
                  <button key={i} className={cls} onClick={() => setCurrent(i)}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className={styles.rightPanel}>
          <div className={styles.questionCard}>
            <div className={styles.qMeta}>
              <span className={styles.qNum}>Q{current + 1}</span>
              <span className={styles.qProgress}>{current + 1} / {questions.length}</span>
            </div>
            <p className={styles.qText}>{q.question}</p>
            <div className={styles.options}>
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  className={`${styles.option}${userAns === i ? ` ${styles.selected}` : ''}`}
                  onClick={() => pick(i)}
                >
                  <span className={styles.optionKey}>{OPTION_LABELS[i]}</span>
                  <span className={styles.optionText}>{opt}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.navButtons}>
            <button
              className={styles.navBtn}
              disabled={current === 0}
              onClick={() => setCurrent((p) => p - 1)}
            >
              ← 이전
            </button>

            {current < questions.length - 1 ? (
              <button className={styles.navBtn} onClick={() => setCurrent((p) => p + 1)}>
                다음 →
              </button>
            ) : (
              <button className={styles.submitBtn} onClick={submit}>
                제출 ({answered}/{questions.length})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
