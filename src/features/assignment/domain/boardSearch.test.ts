import { describe, expect, it } from 'vitest';
import type { Board, BoardMinistry } from './board';
import { searchBoard } from './boardSearch';
import { member } from '@tests/testUtils';

function ministry(id: string, companionIds: string[], recipientIds: string[]): BoardMinistry {
  return { id, number: Number(id.slice(1)), name: null, supervisorId: null, companionIds, recipientIds };
}

describe('searchBoard (EQ)', () => {
  const members = [
    member({ id: 'kim', full_name: '김철수', household_id: 'hKim' }),
    member({ id: 'kimWife', full_name: '이영희', household_id: 'hKim' }),
    member({ id: 'park', full_name: '박민수', household_id: 'hPark' }),
    member({ id: 'outsider', full_name: '김바깥', household_id: 'hOut' }),
  ];
  const board: Board = {
    organization: 'EQ',
    presidencyIds: [],
    pool: { companionIds: ['kim', 'park'], recipientIds: ['hKim', 'hPark'] },
    ministries: [ministry('m1', ['kim'], ['hPark']), ministry('m2', ['park'], ['hKim'])],
  };

  it('returns nothing for a blank query', () => {
    expect(searchBoard(board, members, '  ').hits).toEqual([]);
  });

  it("finds a person's companionship and the companionship serving their household", () => {
    const r = searchBoard(board, members, '철수');
    expect(r.hits).toHaveLength(1);
    expect(r.hits[0].companionOf.map((m) => m.id)).toEqual(['m1']);
    expect(r.hits[0].recipientOf.map((m) => m.id)).toEqual(['m2']);
    expect([...r.rolesByMinistry.get('m1')!]).toEqual(['companion']);
    expect([...r.rolesByMinistry.get('m2')!]).toEqual(['recipient']);
    expect(r.hitIds).toEqual(new Set(['kim', 'hKim']));
  });

  it('finds a family member through their household', () => {
    const r = searchBoard(board, members, '영희');
    expect(r.hits[0].companionOf).toEqual([]);
    expect(r.hits[0].recipientOf.map((m) => m.id)).toEqual(['m2']);
  });

  it('ignores whitespace and skips people not on this board', () => {
    const r = searchBoard(board, members, '김 ');
    expect(r.hits.map((h) => h.member.id)).toEqual(['kim']);
  });
});

describe('searchBoard (RS)', () => {
  const members = [
    member({ id: 'a', full_name: '최지은', gender: 'F' }),
    member({ id: 'b', full_name: '정지은', gender: 'F' }),
  ];
  const board: Board = {
    organization: 'RS',
    presidencyIds: [],
    pool: { companionIds: ['a', 'b'], recipientIds: ['a', 'b'] },
    ministries: [ministry('m1', ['a'], ['b']), ministry('m2', ['b'], ['a'])],
  };

  it('marks both roles when several people match', () => {
    const r = searchBoard(board, members, '지은');
    expect(r.hits.map((h) => h.member.id)).toEqual(['b', 'a']); // 정 < 최
    expect(r.rolesByMinistry.get('m1')).toEqual(new Set(['companion', 'recipient']));
  });

  it('keeps a pooled but unassigned person with empty lists', () => {
    const r = searchBoard({ ...board, ministries: [] }, members, '최지은');
    expect(r.hits[0]).toMatchObject({ companionOf: [], recipientOf: [] });
    expect(r.hitIds.size).toBe(0);
  });
});
