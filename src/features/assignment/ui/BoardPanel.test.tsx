import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Board, BoardMinistry } from '../domain/board';
import { useWorkspaceStore } from '../store';
import { BoardPanel } from './BoardPanel';
import { household, member, renderWorkspace } from '@tests/testUtils';

function ministry(id: string, number: number, supervisorId: string | null): BoardMinistry {
  return { id, number, name: null, supervisorId, companionIds: [], recipientIds: [] };
}

const board: Board = {
  organization: 'EQ',
  presidencyIds: ['s1', 's2'],
  pool: { companionIds: [], recipientIds: [] },
  ministries: [ministry('a', 1, 's1'), ministry('b', 2, 's2'), ministry('c', 3, null)],
};

afterEach(() => useWorkspaceStore.getState().setSupervisorFilter(null));

describe('BoardPanel supervisor filter', () => {
  it('shows every ministry without a filter', () => {
    const { wrapper } = renderWorkspace(<BoardPanel />, { board, canEdit: false });
    render(wrapper);
    expect(screen.getAllByRole('region').filter((r) => r.classList.contains('aw-mcard'))).toHaveLength(3);
  });

  it("renders only the filtered supervisor's ministries", () => {
    useWorkspaceStore.getState().setSupervisorFilter('s1');
    const { wrapper } = renderWorkspace(<BoardPanel />, { board, canEdit: false });
    render(wrapper);
    const cards = screen.getAllByRole('region').filter((r) => r.classList.contains('aw-mcard'));
    expect(cards).toHaveLength(1);
    expect(cards[0]).toHaveAccessibleName('성역 동반자 1');
  });
});

describe('BoardPanel search', () => {
  afterEach(() => useWorkspaceStore.getState().setBoardSearch(''));

  const people = [
    member({ id: 'kim', full_name: '김철수', household_id: 'hKim' }),
    member({ id: 'park', full_name: '박민수', household_id: 'hPark' }),
  ];
  const searchBoard: Board = {
    organization: 'EQ',
    presidencyIds: ['s1'],
    pool: { companionIds: ['kim', 'park'], recipientIds: ['hKim', 'hPark'] },
    ministries: [
      { ...ministry('a', 1, 's1'), companionIds: ['kim'], recipientIds: ['hPark'] },
      { ...ministry('b', 2, null), companionIds: ['park'], recipientIds: ['hKim'] },
      ministry('c', 3, null),
    ],
  };
  const homes = [household({ id: 'hKim', name: '김철수' }), household({ id: 'hPark', name: '박민수' })];

  it("shows the person's companionship and the one serving them, across supervisor filters", async () => {
    useWorkspaceStore.getState().setSupervisorFilter('s1');
    const { wrapper } = renderWorkspace(<BoardPanel />, {
      board: searchBoard,
      members: people,
      households: homes,
      canEdit: false,
    });
    render(wrapper);
    await userEvent.type(screen.getByRole('searchbox', { name: '이름으로 성역 동반자 찾기' }), '철수');

    const cards = screen.getAllByRole('region').filter((r) => r.classList.contains('aw-mcard'));
    expect(cards.map((c) => c.getAttribute('aria-label'))).toEqual(['성역 동반자 1', '성역 동반자 2']);
    const results = within(screen.getByRole('list', { name: '검색 결과' }));
    expect(results.getByText('김철수')).toBeInTheDocument();
    expect(results.getByRole('button', { name: '성역 동반자 1' })).toBeInTheDocument();
    expect(results.getByRole('button', { name: '성역 동반자 2' })).toBeInTheDocument();
  });

  it('says so when nobody on the board matches', async () => {
    const { wrapper } = renderWorkspace(<BoardPanel />, { board: searchBoard, members: people, households: homes });
    render(wrapper);
    await userEvent.type(screen.getByRole('searchbox', { name: '이름으로 성역 동반자 찾기' }), '없는사람');
    expect(screen.getByRole('status')).toHaveTextContent('이 보드에서 찾은 사람이 없습니다');
    expect(screen.queryAllByRole('region').filter((r) => r.classList.contains('aw-mcard'))).toHaveLength(0);
  });
});
