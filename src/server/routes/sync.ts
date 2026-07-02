import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../config.js';
import { findTenantByName, listCompetitions } from '../integrations/kahuna/client.js';
import { isAirtableConfigured } from '../integrations/airtable/client.js';
import { syncKahunaCompetitionToAirtable } from '../services/kahuna-sync.js';
import type { SyncProvider } from '../../shared/types.js';

function airtableConfigFromApp(config: AppConfig) {
  return {
    apiKey: config.airtableApiKey,
    baseId: config.airtableBaseId,
    tableName: config.airtableTableName,
  };
}

export async function registerSyncRoutes(app: FastifyInstance, config: AppConfig) {
  app.get('/api/sync/providers', async () => {
    const airtableReady = isAirtableConfigured(airtableConfigFromApp(config));

    const providers: SyncProvider[] = [
      {
        id: 'kahuna-events',
        name: 'Kahuna Events',
        description: 'Pull competition schedules from Kahuna Events and upload to Airtable.',
        available: airtableReady,
        unavailableReason: airtableReady
          ? undefined
          : 'Add AIRTABLE_API_KEY, AIRTABLE_BASE_ID, and AIRTABLE_TABLE_NAME to your .env (via 1Password).',
      },
      {
        id: 'google-sheets',
        name: 'Google Sheets',
        description: 'Sync schedule rows from a connected Google Sheet.',
        available: false,
        unavailableReason: 'Coming soon.',
      },
    ];

    return { providers, airtableConfigured: airtableReady };
  });

  app.get('/api/kahuna/competitions', async (_request, reply) => {
    const tenant = await findTenantByName(config.kahunaTenantName);

    if (!tenant) {
      return reply.status(404).send({
        error: `Kahuna tenant "${config.kahunaTenantName}" not found`,
      });
    }

    const competitions = await listCompetitions(tenant.id);

    return {
      tenant: { id: tenant.id, name: tenant.name },
      competitions: competitions.map((competition) => ({
        id: competition.id,
        title: competition.title,
        startDate: competition.startDate,
        endDate: competition.endDate,
      })),
    };
  });

  app.post<{ Body: { competitionId?: string } }>('/api/kahuna/sync', async (request, reply) => {
    const airtableConfig = airtableConfigFromApp(config);

    if (!isAirtableConfigured(airtableConfig)) {
      return reply.status(503).send({
        error:
          'Airtable is not configured. Add AIRTABLE_API_KEY, AIRTABLE_BASE_ID, and AIRTABLE_TABLE_NAME to your .env.',
      });
    }

    const competitionId = request.body?.competitionId?.trim();
    if (!competitionId) {
      return reply.status(400).send({ error: 'competitionId is required' });
    }

    try {
      const result = await syncKahunaCompetitionToAirtable(competitionId, airtableConfig);
      return result;
    } catch (syncError) {
      const message = syncError instanceof Error ? syncError.message : 'Sync failed';
      return reply.status(502).send({ error: message });
    }
  });
}
