import { useMemo } from 'react';
import clsx from 'clsx';
import { EmptyState } from 'trust-ui-react';
import { T } from '@/shared/copy';
import { dragOf, overKey, useDragStore, useDropHandler } from '../dnd';
import { filterBySupervisor } from '../domain/board';
import { searchBoard } from '../domain/boardSearch';
import { useWorkspaceStore } from '../store';
import { useWorkspace } from '../workspaceContext';
import { BoardSearch } from './BoardSearch';
import { MinistryCard } from './MinistryCard';

export function BoardPanel() {
  const { org, board, canEdit, members } = useWorkspace();
  const over = useDragStore((s) => s.over === overKey.newMinistry);
  const setOver = useDragStore((s) => s.setOver);
  const handleDrop = useDropHandler(org);
  const supervisorFilter = useWorkspaceStore((s) => s.supervisorFilter);
  const query = useWorkspaceStore((s) => s.boardSearch);
  const searching = query.trim() !== '';
  const result = useMemo(() => searchBoard(board, members, query), [board, members, query]);
  // A search looks across every supervisor: the person being looked for may sit under any of them.
  const shown = searching
    ? board.ministries.filter((m) => result.rolesByMinistry.has(m.id))
    : filterBySupervisor(board.ministries, supervisorFilter);

  return (
    <section className="aw-board">
      {board.ministries.length > 0 && <BoardSearch result={result} />}
      <div className="aw-grid">
        {board.ministries.length === 0 && (
          <EmptyState
            className="app-empty aw-grid-wide"
            headingLevel={4}
            title={T.assign.boardEmpty}
            description={canEdit ? T.assign.boardEmptyHint : undefined}
          />
        )}
        {shown.map((m) => (
          <MinistryCard
            key={m.id}
            ministry={m}
            org={org}
            canEdit={canEdit}
            hitRoles={searching ? result.rolesByMinistry.get(m.id) : undefined}
            hitIds={searching ? result.hitIds : undefined}
          />
        ))}
        {canEdit && !searching && (
          <div
            className={clsx('aw-newg', over && 'aw-newg--over')}
            onDragOver={(e) => {
              if (!dragOf(e)) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              setOver(overKey.newMinistry);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDrop(e, { type: 'new' });
            }}
          >
            <div>
              {T.assign.newMinistry}
              <br />
              <small>{T.assign.newMinistryHint}</small>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
