import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import styles from './GameModal.module.scss';
import type { MatchGame, MatchStatus, Referee } from '../../types';

interface Props {
  game: Partial<MatchGame> | null;
  date: string;
  referees: Referee[];
  existingTeams: string[];
  onSave: (game: Partial<MatchGame>) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: MatchStatus; label: string }[] = [
  { value: 'draft', label: '임시' },
  { value: 'pending', label: '확정' },
  { value: 'done', label: '완료' },
];

const EMPTY: Partial<MatchGame> = {
  startTime: '',
  endTime: '',
  tournament: '2026 KLA 정규시즌',
  matchInfo: '',
  homeTeam: '',
  awayTeam: '',
  lead: '',
  trail: '',
  cbo: '',
  tableRef: '',
  shadowing: '',
  status: 'draft',
  memo: '',
};

export default function GameModal({ game, date, referees, existingTeams, onSave, onDelete, onClose }: Props) {
  const [form, setForm] = useState<Partial<MatchGame>>({ ...EMPTY, date });

  useEffect(() => {
    setForm(game ? { ...game } : { ...EMPTY, date });
  }, [game, date]);

  const set = (key: keyof MatchGame, val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = () => {
    if (!form.startTime || !form.homeTeam || !form.awayTeam) return;
    onSave({ ...form, date });
    onClose();
  };

  const handleDelete = () => {
    if (form.id && onDelete) {
      onDelete(form.id);
      onClose();
    }
  };

  const refNames = referees.map((r) => r.name);
  const allTeams = [...new Set(existingTeams)];
  const isEditing = !!game?.id;

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>{isEditing ? '경기 수정' : '경기 추가'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className={styles.body}>
          {/* 기본 정보 */}
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="startTime">시작 시간</label>
              <input
                id="startTime"
                type="time"
                className={styles.input}
                value={form.startTime ?? ''}
                onChange={(e) => set('startTime', e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="endTime">종료 시간</label>
              <input
                id="endTime"
                type="time"
                className={styles.input}
                value={form.endTime ?? ''}
                onChange={(e) => set('endTime', e.target.value)}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="tournament">대회명</label>
              <input
                id="tournament"
                className={styles.input}
                value={form.tournament ?? ''}
                onChange={(e) => set('tournament', e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="matchInfo">경기 정보</label>
              <input
                id="matchInfo"
                className={styles.input}
                placeholder="예: 예선 A조 1경기"
                value={form.matchInfo ?? ''}
                onChange={(e) => set('matchInfo', e.target.value)}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="homeTeam">홈팀</label>
              <input
                id="homeTeam"
                className={styles.input}
                list="teams-list"
                value={form.homeTeam ?? ''}
                onChange={(e) => set('homeTeam', e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="awayTeam">원정팀</label>
              <input
                id="awayTeam"
                className={styles.input}
                list="teams-list"
                value={form.awayTeam ?? ''}
                onChange={(e) => set('awayTeam', e.target.value)}
              />
            </div>
          </div>

          <datalist id="teams-list">
            {allTeams.map((t) => <option key={t} value={t} />)}
          </datalist>
          <datalist id="refs-list">
            {refNames.map((n) => <option key={n} value={n} />)}
          </datalist>

          <span className={styles.sectionTitle}>심판 배정</span>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="lead">주심</label>
              <input id="lead" className={styles.input} list="refs-list" value={form.lead ?? ''} onChange={(e) => set('lead', e.target.value)} />
            </div>
            <div className={styles.field}>
              <label htmlFor="trail">부심</label>
              <input id="trail" className={styles.input} list="refs-list" value={form.trail ?? ''} onChange={(e) => set('trail', e.target.value)} />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="cbo">CBO</label>
              <input id="cbo" className={styles.input} list="refs-list" value={form.cbo ?? ''} onChange={(e) => set('cbo', e.target.value)} />
            </div>
            <div className={styles.field}>
              <label htmlFor="tableRef">Table</label>
              <input id="tableRef" className={styles.input} list="refs-list" value={form.tableRef ?? ''} onChange={(e) => set('tableRef', e.target.value)} />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="shadowing">섀도잉</label>
              <input id="shadowing" className={styles.input} list="refs-list" value={form.shadowing ?? ''} onChange={(e) => set('shadowing', e.target.value)} />
            </div>
            <div className={styles.field}>
              <label htmlFor="status">상태</label>
              <select id="status" className={styles.select} value={form.status ?? 'draft'} onChange={(e) => set('status', e.target.value)}>
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="memo">메모</label>
            <textarea
              id="memo"
              className={styles.textarea}
              value={form.memo ?? ''}
              onChange={(e) => set('memo', e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <div className={styles.footer}>
          {isEditing && onDelete && (
            <button className={styles.deleteBtn} onClick={handleDelete}>
              삭제
            </button>
          )}
          <div className={styles.actions}>
            <button className={styles.cancelBtn} onClick={onClose}>취소</button>
            <button className={styles.saveBtn} onClick={handleSave}>저장</button>
          </div>
        </div>
      </div>
    </div>
  );
}
