import StatusBadge from '../ui/StatusBadge';
import RoleBadge from '../ui/RoleBadge';
import styles from './GameCard.module.scss';
import type { MatchGame, MatchRole } from '../../types';

interface Props {
  game: MatchGame;
  filterRefs: string[];
  onClick: () => void;
}

interface RoleEntry {
  role: MatchRole;
  name: string;
}

function getRoles(game: MatchGame): RoleEntry[] {
  const entries: RoleEntry[] = [];
  if (game.lead) entries.push({ role: '주심', name: game.lead });
  if (game.trail) entries.push({ role: '부심', name: game.trail });
  if (game.cbo) entries.push({ role: 'CBO', name: game.cbo });
  if (game.tableRef) entries.push({ role: 'Table', name: game.tableRef });
  if (game.shadowing) entries.push({ role: '섀도잉', name: game.shadowing });
  return entries;
}

function getRefRole(game: MatchGame, name: string): MatchRole | null {
  if (game.lead === name) return '주심';
  if (game.trail === name) return '부심';
  if (game.cbo === name) return 'CBO';
  if (game.tableRef === name) return 'Table';
  if (game.shadowing === name) return '섀도잉';
  return null;
}

function isInGame(game: MatchGame, names: string[]) {
  return names.some(
    (n) =>
      game.lead === n ||
      game.trail === n ||
      game.cbo === n ||
      game.tableRef === n ||
      game.shadowing === n,
  );
}

export default function GameCard({ game, filterRefs, onClick }: Props) {
  const isFiltering = filterRefs.length > 0;
  const inGame = isFiltering && isInGame(game, filterRefs);

  let cardClass = styles.card;
  if (isFiltering) {
    cardClass += inGame ? ` ${styles.highlighted}` : ` ${styles.dimmed}`;
  }

  const roles = getRoles(game);
  const visibleRoles: RoleEntry[] = inGame
    ? filterRefs
        .map((n) => {
          const role = getRefRole(game, n);
          return role ? { role, name: n } : null;
        })
        .filter((x): x is RoleEntry => x !== null)
    : roles;

  return (
    <div className={cardClass} onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onClick()}>
      <div className={styles.header}>
        <span className={styles.tournament}>{game.tournament}</span>
        <span className={styles.timeRange}>
          {game.startTime}–{game.endTime}
        </span>
      </div>

      <div className={styles.matchInfo}>{game.matchInfo}</div>

      <div className={styles.teams}>
        {game.homeTeam}
        <span className={styles.vs}>vs</span>
        {game.awayTeam}
      </div>

      <div className={styles.roles}>
        {(inGame ? visibleRoles : roles).map(({ role, name }) => (
          <RoleBadge key={`${role}-${name}`} role={role} name={name} />
        ))}
      </div>

      <div className={styles.footer}>
        <span className={styles.memo}>{game.memo}</span>
        <StatusBadge status={game.status} />
      </div>
    </div>
  );
}
