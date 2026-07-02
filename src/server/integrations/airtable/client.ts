import type { AirtableScheduleFields } from '../../../shared/types.js';

type AirtableListResponse = {
  records: Array<{ id: string; fields: Record<string, unknown> }>;
  offset?: string;
};

type AirtableWriteResponse = {
  records: Array<{ id: string; fields: Record<string, unknown> }>;
};

export type AirtableConfig = {
  apiKey: string;
  baseId: string;
  tableName: string;
};

const BATCH_SIZE = 10;

function tableUrl(config: AirtableConfig): string {
  return `https://api.airtable.com/v0/${config.baseId}/${encodeURIComponent(config.tableName)}`;
}

function headers(config: AirtableConfig): HeadersInit {
  return {
    Authorization: `Bearer ${config.apiKey}`,
    'Content-Type': 'application/json',
  };
}

export async function listGameIdIndex(config: AirtableConfig): Promise<Map<string, string>> {
  const index = new Map<string, string>();
  let offset: string | undefined;

  do {
    const params = new URLSearchParams({
      pageSize: '100',
      'fields[]': 'Game ID',
    });

    if (offset) {
      params.set('offset', offset);
    }

    const response = await fetch(`${tableUrl(config)}?${params}`, {
      headers: headers(config),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Airtable list failed (${response.status}): ${body}`);
    }

    const data = (await response.json()) as AirtableListResponse;

    for (const record of data.records) {
      const gameId = record.fields['Game ID'];
      if (typeof gameId === 'string' && gameId.trim()) {
        index.set(gameId.trim(), record.id);
      }
    }

    offset = data.offset;
  } while (offset);

  return index;
}

async function batchCreate(
  config: AirtableConfig,
  records: AirtableScheduleFields[],
): Promise<number> {
  if (records.length === 0) {
    return 0;
  }

  const response = await fetch(tableUrl(config), {
    method: 'POST',
    headers: headers(config),
    body: JSON.stringify({
      records: records.map((fields) => ({ fields })),
      typecast: true,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Airtable create failed (${response.status}): ${body}`);
  }

  const data = (await response.json()) as AirtableWriteResponse;
  return data.records.length;
}

async function batchUpdate(
  config: AirtableConfig,
  updates: Array<{ id: string; fields: AirtableScheduleFields }>,
): Promise<number> {
  if (updates.length === 0) {
    return 0;
  }

  const response = await fetch(tableUrl(config), {
    method: 'PATCH',
    headers: headers(config),
    body: JSON.stringify({
      records: updates.map(({ id, fields }) => ({ id, fields })),
      typecast: true,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Airtable update failed (${response.status}): ${body}`);
  }

  const data = (await response.json()) as AirtableWriteResponse;
  return data.records.length;
}

export type UpsertResult = {
  created: number;
  updated: number;
};

export async function upsertScheduleRows(
  config: AirtableConfig,
  rows: AirtableScheduleFields[],
): Promise<UpsertResult> {
  const index = await listGameIdIndex(config);
  const toCreate: AirtableScheduleFields[] = [];
  const toUpdate: Array<{ id: string; fields: AirtableScheduleFields }> = [];

  for (const fields of rows) {
    const recordId = index.get(fields['Game ID']);
    if (recordId) {
      toUpdate.push({ id: recordId, fields });
    } else {
      toCreate.push(fields);
    }
  }

  let created = 0;
  let updated = 0;

  for (let i = 0; i < toCreate.length; i += BATCH_SIZE) {
    created += await batchCreate(config, toCreate.slice(i, i + BATCH_SIZE));
  }

  for (let i = 0; i < toUpdate.length; i += BATCH_SIZE) {
    updated += await batchUpdate(config, toUpdate.slice(i, i + BATCH_SIZE));
  }

  return { created, updated };
}

export function isAirtableConfigured(config: Partial<AirtableConfig>): config is AirtableConfig {
  return Boolean(config.apiKey && config.baseId && config.tableName);
}
