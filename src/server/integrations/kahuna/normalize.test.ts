import { describe, expect, it } from 'vitest';
import { formatMatchDateTime, mapKahunaStatus, normalizeMatchToAirtable } from './normalize.js';
import type { KahunaMatch } from './types.js';

const DIVISIONS_TAG_LIST_ID = '697ba672e7a418b209150329';

function sampleMatch(overrides: Partial<KahunaMatch> = {}): KahunaMatch {
  return {
    id: '6a025c0cc550c3a92f2be8ee',
    date: '2026-05-16T14:00:00.000Z',
    date_tz: 'America/Los_Angeles',
    team1: { id: 't1', name: 'SAN CLEMENTE RED' },
    team2: { id: 't2', name: 'SC ELITE' },
    location: {
      relationTo: 'venues',
      value: { id: 'v1', name: 'EL TORO HS 1' },
    },
    tags: [
      { id: 'tag1', name: '10U_BOYS', tagList: DIVISIONS_TAG_LIST_ID },
      { id: 'tag2', name: '2026-05-16', tagList: 'other-list' },
    ],
    displayMetadata: [
      { id: 'm1', key: 'Game ID', value: '10B01' },
      { id: 'm2', key: 'Comments', value: 'W/L E1/E4' },
    ],
    externalMapping: { externalId: '10B01' },
    status: 'completed',
    team1Score: 19,
    team2Score: 2,
    ...overrides,
  };
}

describe('normalizeMatchToAirtable', () => {
  it('maps Kahuna match fields to Airtable columns', () => {
    const row = normalizeMatchToAirtable(sampleMatch(), DIVISIONS_TAG_LIST_ID);

    expect(row).toEqual({
      'Game ID': '10B01',
      'Stream Date': '2026-05-16',
      'Scheduled Start Time': '7:00 AM',
      'Site Name': 'EL TORO HS 1',
      'TEAM 1': 'SAN CLEMENTE RED',
      'TEAM 2': 'SC ELITE',
      'TEAM 1 SCORE': '19',
      'TEAM 2 SCORE': '2',
      'SCHEDULE NOTES': 'W/L E1/E4',
      DIVISION: '10U_BOYS',
      Status: 'Final',
    });
  });

  it('returns null when game id is missing', () => {
    expect(
      normalizeMatchToAirtable(
        sampleMatch({ externalMapping: { provider: 'none' } }),
        DIVISIONS_TAG_LIST_ID,
      ),
    ).toBeNull();
  });
});

describe('formatMatchDateTime', () => {
  it('formats date and time in the given timezone', () => {
    expect(formatMatchDateTime('2026-05-16T14:00:00.000Z', 'America/Los_Angeles')).toEqual({
      streamDate: '2026-05-16',
      startTime: '7:00 AM',
    });
  });
});

describe('mapKahunaStatus', () => {
  it('maps Kahuna statuses to Airtable single-select options', () => {
    expect(mapKahunaStatus('scheduled')).toBe('Scheduled');
    expect(mapKahunaStatus('in_progress')).toBe('Live');
    expect(mapKahunaStatus('completed')).toBe('Final');
    expect(mapKahunaStatus('cancelled')).toBe('Scheduled');
  });
});
