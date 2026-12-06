import clsx from 'clsx';
import { TextField } from 'trust-ui-react';
import { T } from '@/shared/copy';
import { ministryLabel, type BoardMinistry } from '../domain/board';
import type { BoardSearchResult } from '../domain/boardSearch';
import { useWorkspaceStore } from '../store';

/** Highlights a found ministry and brings its card into view. */
function useJumpTo() {
  const setHot = useWorkspaceStore((s) => s.setHotMinistryId);
  return (id: string) => {
    setHot(id);
    document
      .querySelector(`[data-ministry-id="${CSS.escape(id)}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
}

function MinistryLinks({
  tag,
  recipient,
  list,
  onJump,
}: {
  tag: string;
  recipient?: boolean;
  list: BoardMinistry[];
  onJump: (id: string) => void;
}) {
  if (list.length === 0) return null;
  return (
    <span className="aw-bs-role">
      <span className={clsx('aw-bs-tag', recipient && 'aw-bs-tag--rcp')}>{tag}</span>
      {list.map((m) => (
        <button key={m.id} type="button" className="aw-bs-link" onClick={() => onJump(m.id)}>
          {ministryLabel(m)}
        </button>
      ))}
    </span>
  );
}

/** The board's own name search: who was found, where they serve (담당) and who serves them (대상). */
export function BoardSearch({ result }: { result: BoardSearchResult }) {
  const query = useWorkspaceStore((s) => s.boardSearch);
  const setQuery = useWorkspaceStore((s) => s.setBoardSearch);
  const jump = useJumpTo();
  const active = query.trim() !== '';

  return (
    <div className="aw-bs">
      <div className="aw-search aw-bs-field">
        <TextField
          type="search"
          size="sm"
          shape="square"
          fullWidth
          placeholder={T.assign.boardSearch}
          aria-label={T.assign.boardSearch}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setQuery('');
          }}
        />
      </div>
      {active &&
        (result.hits.length === 0 ? (
          <p className="aw-bs-none" role="status">
            {T.assign.boardSearchNone}
          </p>
        ) : (
          <ul className="aw-bs-list" aria-label={T.assign.boardSearchResults}>
            {result.hits.map(({ member, companionOf, recipientOf }) => (
              <li key={member.id}>
                <span className="aw-bs-name">{member.full_name}</span>
                <MinistryLinks tag={T.assign.hitCompanion} list={companionOf} onJump={jump} />
                <MinistryLinks tag={T.assign.hitRecipient} recipient list={recipientOf} onJump={jump} />
                {companionOf.length === 0 && recipientOf.length === 0 && (
                  <span className="aw-bs-unassigned">{T.assign.hitUnassigned}</span>
                )}
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
