import type { AirtableScheduleFields } from '../../../shared/types.js';
import type { KahunaMatch, KahunaTag } from './types.js';

export function formatMatchDateTime(
  isoDate: string,
  timeZone: string,
): { streamDate: string; startTime: string } {
  const date = new Date(isoDate);

  return {
    // Airtable `date` fields expect YYYY-MM-DD
    streamDate: date.toLocaleDateString('en-CA', { timeZone }),
    startTime: date.toLocaleTimeString('en-US', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }),
  };
}

export function mapKahunaStatus(status: string | undefined): string {
  const statusMap: Record<string, string> = {
    scheduled: 'Scheduled',
    in_progress: 'Live',
    completed: 'Final',
    cancelled: 'Scheduled',
  };

  return status ? (statusMap[status] ?? 'Scheduled') : 'Scheduled';
}

function formatScore(score: number | null | undefined): string | undefined {
  if (score == null) {
    return undefined;
  }

  return String(score);
}

function resolveTeamName(team: KahunaMatch['team1']): string {
  return typeof team === 'string' ? '' : (team?.name ?? '');
}

function resolveDivision(tags: KahunaMatch['tags'], divisionsTagListId: string | null): string {
  if (!divisionsTagListId || !tags) {
    return '';
  }

  for (const tag of tags) {
    if (typeof tag === 'string') {
      continue;
    }

    if (tag.tagList === divisionsTagListId) {
      return tag.name;
    }
  }

  return '';
}

function resolveScheduleNotes(displayMetadata: KahunaMatch['displayMetadata']): string {
  return displayMetadata?.find((item) => item.key === 'Comments')?.value ?? '';
}

export function normalizeMatchToAirtable(
  match: KahunaMatch,
  divisionsTagListId: string | null,
): AirtableScheduleFields | null {
  const gameId = match.externalMapping?.externalId?.trim();
  if (!gameId) {
    return null;
  }

  const timeZone = match.date_tz ?? 'America/Los_Angeles';
  const { streamDate, startTime } = formatMatchDateTime(match.date, timeZone);
  const venue = match.location?.value?.name ?? '';

  const fields: AirtableScheduleFields = {
    'Game ID': gameId,
    'Stream Date': streamDate,
    'Scheduled Start Time': startTime,
    'Site Name': venue,
    'TEAM 1': resolveTeamName(match.team1),
    'TEAM 2': resolveTeamName(match.team2),
    'SCHEDULE NOTES': resolveScheduleNotes(match.displayMetadata),
    DIVISION: resolveDivision(match.tags as KahunaTag[] | undefined, divisionsTagListId),
    Status: mapKahunaStatus(match.status),
  };

  const team1Score = formatScore(match.team1Score);
  if (team1Score !== undefined) {
    fields['TEAM 1 SCORE'] = team1Score;
  }

  const team2Score = formatScore(match.team2Score);
  if (team2Score !== undefined) {
    fields['TEAM 2 SCORE'] = team2Score;
  }

  return fields;
}
