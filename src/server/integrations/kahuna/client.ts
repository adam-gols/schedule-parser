import type {
  KahunaCompetition,
  KahunaMatch,
  KahunaPaginated,
  KahunaTagList,
  KahunaTenant,
} from './types.js';

const KAHUNA_BASE_URL = 'https://www.kahunaevents.com/api';

function kahunaParams(entries: Record<string, string>): URLSearchParams {
  return new URLSearchParams(entries);
}

async function kahunaGet<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = `${KAHUNA_BASE_URL}${path}?${kahunaParams(params)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Kahuna API error (${response.status}): ${path}`);
  }

  return response.json() as Promise<T>;
}

export async function findTenantByName(name: string): Promise<KahunaTenant | null> {
  const data = await kahunaGet<KahunaPaginated<KahunaTenant>>('/tenants', {
    'where[name][equals]': name,
    depth: '0',
    'select[name]': 'true',
  });

  return data.docs[0] ?? null;
}

export async function listCompetitions(tenantId: string): Promise<KahunaCompetition[]> {
  const competitions: KahunaCompetition[] = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const data = await kahunaGet<KahunaPaginated<KahunaCompetition>>('/competitions', {
      'where[tenant][equals]': tenantId,
      depth: '0',
      sort: '-startDate',
      limit: '100',
      page: String(page),
      'select[title]': 'true',
      'select[startDate]': 'true',
      'select[endDate]': 'true',
    });

    competitions.push(...data.docs);
    hasNextPage = data.hasNextPage;
    page += 1;
  }

  return competitions;
}

export async function getCompetitionDivisionsTagListId(
  competitionId: string,
): Promise<string | null> {
  const competition = await kahunaGet<KahunaCompetition>(`/competitions/${competitionId}`, {
    depth: '1',
    'select[tagLists]': 'true',
    'populate[tag-lists][name]': 'true',
  });

  const tagLists = competition.tagLists ?? [];
  for (const tagList of tagLists) {
    if (typeof tagList === 'string') {
      continue;
    }

    if (tagList.name === 'Divisions') {
      return tagList.id;
    }
  }

  return null;
}

const MATCH_SELECT_PARAMS: Record<string, string> = {
  'select[date]': 'true',
  'select[date_tz]': 'true',
  'select[team1]': 'true',
  'select[team2]': 'true',
  'select[location]': 'true',
  'select[tags]': 'true',
  'select[externalMapping]': 'true',
  'select[displayMetadata]': 'true',
  'select[status]': 'true',
  'select[team1Score]': 'true',
  'select[team2Score]': 'true',
  'populate[teams][name]': 'true',
  'populate[venues][name]': 'true',
  'populate[subvenues][name]': 'true',
  'populate[tags][name]': 'true',
  'populate[tags][tagList]': 'true',
};

export async function listMatches(competitionId: string): Promise<KahunaMatch[]> {
  const matches: KahunaMatch[] = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const data = await kahunaGet<KahunaPaginated<KahunaMatch>>('/matches', {
      'where[competition][equals]': competitionId,
      depth: '1',
      sort: 'date',
      limit: '100',
      page: String(page),
      ...MATCH_SELECT_PARAMS,
    });

    matches.push(...data.docs);
    hasNextPage = data.hasNextPage;
    page += 1;
  }

  return matches;
}

export function getCompetitionTitle(competitionId: string): Promise<string> {
  return kahunaGet<KahunaCompetition>(`/competitions/${competitionId}`, {
    depth: '0',
    'select[title]': 'true',
  }).then((competition) => competition.title);
}

export type { KahunaTagList };
