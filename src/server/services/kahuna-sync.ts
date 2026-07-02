import type { KahunaSyncResult } from '../../shared/types.js';
import {
  getCompetitionDivisionsTagListId,
  getCompetitionTitle,
  listMatches,
} from '../integrations/kahuna/client.js';
import { normalizeMatchToAirtable } from '../integrations/kahuna/normalize.js';
import { type AirtableConfig, upsertScheduleRows } from '../integrations/airtable/client.js';

export async function syncKahunaCompetitionToAirtable(
  competitionId: string,
  airtableConfig: AirtableConfig,
): Promise<KahunaSyncResult> {
  const [competitionTitle, divisionsTagListId, matches] = await Promise.all([
    getCompetitionTitle(competitionId),
    getCompetitionDivisionsTagListId(competitionId),
    listMatches(competitionId),
  ]);

  const rows = [];
  let skipped = 0;

  for (const match of matches) {
    const row = normalizeMatchToAirtable(match, divisionsTagListId);
    if (row) {
      rows.push(row);
    } else {
      skipped += 1;
    }
  }

  const { created, updated } = await upsertScheduleRows(airtableConfig, rows);

  return {
    competitionId,
    competitionTitle,
    matchCount: matches.length,
    created,
    updated,
    skipped,
  };
}
