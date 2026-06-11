import { useState, useMemo } from 'react';
import { Plus, X, Download } from 'lucide-react';
import GameCard from '../../components/schedule/GameCard';
import GameModal from '../../components/schedule/GameModal';
import { useMatches, useSaveMatch, useDeleteMatch } from '../../hooks/useMatches';
import { useReferees } from '../../hooks/useReferees';
import { MOCK_MATCHES } from '../../data/mock';
import type { MatchGame, Referee } from '../../types';
import styles from './Schedule.module.scss';

function formatTabDate(d: string) {
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric', weekday: 'short' });
}

function getInitialDates(): string[] {
  const all = [...new Set(MOCK_MATCHES.map((m) => m.date))].sort();
  return all.length > 0 ? all : [new Date().toISOString().slice(0, 10)];
}

interface RefStats {
  field: number;
  table: number;
}

function calcRefStats(games: MatchGame[]): Record<string, RefStats> {
  const stats: Record<string, RefStats> = {};
  const inc = (name: string, key: keyof RefStats) => {
    if (!name) return;
    if (!stats[name]) stats[name] = { field: 0, table: 0 };
    stats[name][key]++;
  };
  games.forEach((g) => {
    inc(g.lead, 'field');
    inc(g.trail, 'field');
    inc(g.cbo, 'field');
    inc(g.shadowing, 'field');
    inc(g.tableRef, 'table');
  });
  return stats;
}

function exportCSV(games: MatchGame[]) {
  const headers = ['날짜', '시작', '종료', '대회', '경기정보', '홈', '원정', '주심', '부심', 'CBO', 'Table', '섀도잉', '상태', '메모'];
  const rows = games.map((g) =>
    [g.date, g.startTime, g.endTime, g.tournament, g.matchInfo, g.homeTeam, g.awayTeam, g.lead, g.trail, g.cbo, g.tableRef, g.shadowing, g.status, g.memo].join(','),
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ref-schedule-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Schedule() {
  const [dates, setDates] = useState<string[]>(getInitialDates);
  const [selectedDate, setSelectedDate] = useState<string>(dates[0]);
  const [filterRefs, setFilterRefs] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<Partial<MatchGame> | null>(null);
  const [defaultTime, setDefaultTime] = useState('');

  const { data: games = [] } = useMatches(selectedDate);
  const { data: referees = [] } = useReferees();
  const saveMatch = useSaveMatch();
  const deleteMatch = useDeleteMatch(selectedDate);

  const timeSlots = useMemo(() => {
    const times = [...new Set(games.map((g) => g.startTime))].sort();
    return times;
  }, [games]);

  const gamesByTime = useMemo(() => {
    const map: Record<string, MatchGame[]> = {};
    games.forEach((g) => {
      if (!map[g.startTime]) map[g.startTime] = [];
      map[g.startTime].push(g);
    });
    return map;
  }, [games]);

  const refStats = useMemo(() => calcRefStats(games), [games]);

  const participatingRefs = useMemo(() => {
    const names = new Set(Object.keys(refStats));
    const matched = referees.filter((r) => names.has(r.name));
    const nonTrainee = matched.filter((r) => r.grade !== 'Trainee');
    const trainees = matched.filter((r) => r.grade === 'Trainee');
    return { nonTrainee, trainees };
  }, [referees, refStats]);

  const allTeams = useMemo(() => {
    const teams: string[] = [];
    games.forEach((g) => {
      if (g.homeTeam) teams.push(g.homeTeam);
      if (g.awayTeam) teams.push(g.awayTeam);
    });
    return [...new Set(teams)];
  }, [games]);

  const toggleFilter = (name: string) => {
    setFilterRefs((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const handleAddDate = () => {
    const last = dates[dates.length - 1];
    const next = new Date(last + 'T00:00:00');
    next.setDate(next.getDate() + 7);
    const iso = next.toISOString().slice(0, 10);
    if (!dates.includes(iso)) setDates((prev) => [...prev, iso].sort());
    setSelectedDate(iso);
    setFilterRefs([]);
  };

  const handleTabChange = (date: string) => {
    setSelectedDate(date);
    setFilterRefs([]);
  };

  const openAdd = (time?: string) => {
    setDefaultTime(time ?? '');
    setEditingGame(null);
    setModalOpen(true);
  };

  const openEdit = (game: MatchGame) => {
    setEditingGame(game);
    setModalOpen(true);
  };

  const handleSave = (data: Partial<MatchGame>) => {
    const newGame: Partial<MatchGame> = {
      ...data,
      id: data.id ?? `local-${Date.now()}`,
      startTime: data.startTime ?? defaultTime,
      date: selectedDate,
    };
    saveMatch.mutate(newGame);
    // Add date tab if not present
    if (!dates.includes(selectedDate)) {
      setDates((prev) => [...prev, selectedDate].sort());
    }
  };

  const handleDelete = (id: string) => {
    deleteMatch.mutate(id);
  };

  return (
    <div className={styles.page}>
      {/* Top bar */}
      <div className={styles.topBar}>
        <div className={styles.dateTabs}>
          {dates.map((d) => (
            <button
              key={d}
              className={d === selectedDate ? styles.activeTab : styles.tab}
              onClick={() => handleTabChange(d)}
            >
              {formatTabDate(d)}
            </button>
          ))}
          <button className={styles.addDateBtn} onClick={handleAddDate}>+ 날짜</button>
        </div>
        <div className={styles.topActions}>
          <button className={styles.csvBtn} onClick={() => exportCSV(games)}>
            <Download size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            CSV
          </button>
        </div>
      </div>

      {/* Filter bar */}
      {filterRefs.length > 0 && (
        <div className={styles.filterBar}>
          <span className={styles.filterLabel}>필터</span>
          {filterRefs.map((name) => (
            <span key={name} className={styles.filterChip}>
              {name}
              <button className={styles.chipRemove} onClick={() => toggleFilter(name)}>
                <X size={11} />
              </button>
            </span>
          ))}
          <button className={styles.clearAllBtn} onClick={() => setFilterRefs([])}>
            전체 해제
          </button>
        </div>
      )}

      <div className={styles.body}>
        {/* Timeline */}
        <div className={styles.timeline}>
          {timeSlots.length === 0 ? (
            <div className={styles.emptyTimeline}>
              <span>이 날짜에 배정된 경기가 없습니다</span>
              <button className={styles.addGameBtn} onClick={() => openAdd()}>
                + 첫 경기 추가
              </button>
            </div>
          ) : (
            <>
              {timeSlots.map((time) => (
                <div key={time} className={styles.timeSlot}>
                  <div className={styles.timeLabel}>{time}</div>
                  <div className={styles.gameCards}>
                    {(gamesByTime[time] ?? []).map((game) => (
                      <GameCard
                        key={game.id}
                        game={game}
                        filterRefs={filterRefs}
                        onClick={() => openEdit(game)}
                      />
                    ))}
                    <button
                      className={styles.addCardBtn}
                      onClick={() => openAdd(time)}
                      title="이 시간에 경기 추가"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              ))}
              <div className={styles.addGameRow}>
                <button className={styles.addGameBtn} onClick={() => openAdd()}>
                  + 경기 추가
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right sidebar */}
        <div className={styles.refSidebar}>
          {participatingRefs.nonTrainee.length > 0 && (
            <>
              <div className={styles.refSidebarTitle}>심판 현황</div>
              {participatingRefs.nonTrainee.map((ref) => (
                <RefItem
                  key={ref.id}
                  ref={ref}
                  stats={refStats[ref.name] ?? { field: 0, table: 0 }}
                  selected={filterRefs.includes(ref.name)}
                  onToggle={() => toggleFilter(ref.name)}
                />
              ))}
            </>
          )}

          {participatingRefs.trainees.length > 0 && (
            <>
              <div className={styles.divider} />
              <div className={styles.refSidebarTitle}>Trainee</div>
              {participatingRefs.trainees.map((ref) => (
                <RefItem
                  key={ref.id}
                  ref={ref}
                  stats={refStats[ref.name] ?? { field: 0, table: 0 }}
                  selected={filterRefs.includes(ref.name)}
                  onToggle={() => toggleFilter(ref.name)}
                />
              ))}
            </>
          )}

          {participatingRefs.nonTrainee.length === 0 &&
            participatingRefs.trainees.length === 0 && (
              <div style={{ padding: '16px 12px', fontSize: '11px', color: 'var(--color-muted)' }}>
                배정된 심판 없음
              </div>
            )}
        </div>
      </div>

      {modalOpen && (
        <GameModal
          game={editingGame}
          date={selectedDate}
          referees={referees}
          existingTeams={allTeams}
          onSave={handleSave}
          onDelete={editingGame?.id ? handleDelete : undefined}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}

interface RefItemProps {
  ref: Referee;
  stats: { field: number; table: number };
  selected: boolean;
  onToggle: () => void;
}

function RefItem({ ref, stats, selected, onToggle }: RefItemProps) {
  return (
    <div
      className={`${styles.refItem}${selected ? ` ${styles.selected}` : ''}`}
      onClick={onToggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onToggle()}
    >
      <div className={styles.refLeft}>
        <span className={styles.refName}>{ref.name}</span>
        <span className={styles.refGrade}>{ref.grade}</span>
      </div>
      <div className={styles.refBadges}>
        {stats.field > 0 && (
          <span className={`${styles.countBadge} ${styles.field}`}>{stats.field}</span>
        )}
        {stats.table > 0 && (
          <span className={`${styles.countBadge} ${styles.table}`}>{stats.table}</span>
        )}
      </div>
    </div>
  );
}
