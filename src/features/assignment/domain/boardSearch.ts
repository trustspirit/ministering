import type { Member } from '@/features/members/types';
import { pooledIds, type AssignRole, type Board, type BoardMinistry } from './board';

/** One person the board search found, with every ministry they serve in and every ministry that serves them. */
export interface PersonHit {
  member: Member;
  /** Ministries where the person is a companion (성역 담당). */
  companionOf: BoardMinistry[];
  /** Ministries assigned to the person (EQ: to their household) (성역 대상). */
  recipientOf: BoardMinistry[];
}

export interface BoardSearchResult {
  hits: PersonHit[];
  /** ministry id → the roles the found people hold in it */
  rolesByMinistry: Map<string, Set<AssignRole>>;
  /** Ids to highlight on the cards: companion member ids and recipient ids (EQ household / RS member). */
  hitIds: Set<string>;
}

const normalize = (s: string) => s.replace(/\s+/g, '');

/**
 * Finds people on this board by name. A person counts when they are on the board at all: pooled or assigned as a
 * companion, or as a recipient (EQ: through their household). Anyone else would only ever show "not assigned".
 */
export function searchBoard(board: Board, members: Member[], query: string): BoardSearchResult {
  const q = normalize(query);
  const empty: BoardSearchResult = { hits: [], rolesByMinistry: new Map(), hitIds: new Set() };
  if (!q) return empty;

  const eq = board.organization === 'EQ';
  const companionPool = pooledIds(board, 'companion');
  const recipientPool = pooledIds(board, 'recipient');
  const recipientKey = (m: Member) => (eq ? m.household_id : m.id);

  const result = empty;
  for (const m of members) {
    if (!normalize(m.full_name).includes(q)) continue;
    const key = recipientKey(m);
    const isCompanion = companionPool.has(m.id);
    const isRecipient = key !== null && recipientPool.has(key);
    if (!isCompanion && !isRecipient) continue;

    const companionOf = isCompanion ? board.ministries.filter((x) => x.companionIds.includes(m.id)) : [];
    const recipientOf = isRecipient ? board.ministries.filter((x) => x.recipientIds.includes(key)) : [];
    result.hits.push({ member: m, companionOf, recipientOf });

    const mark = (list: BoardMinistry[], role: AssignRole, id: string) => {
      for (const x of list) {
        const roles = result.rolesByMinistry.get(x.id) ?? new Set<AssignRole>();
        roles.add(role);
        result.rolesByMinistry.set(x.id, roles);
      }
      if (list.length > 0) result.hitIds.add(id);
    };
    mark(companionOf, 'companion', m.id);
    if (key !== null) mark(recipientOf, 'recipient', key);
  }
  result.hits.sort((a, b) => a.member.full_name.localeCompare(b.member.full_name, 'ko'));
  return result;
}
