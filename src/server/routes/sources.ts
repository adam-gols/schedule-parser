import type { FastifyInstance } from 'fastify';
import { desc } from 'drizzle-orm';
import type { AppDb } from '../db/index.js';
import { sheetSources } from '../db/schema.js';
import type { CreateSheetSourceInput } from '../../shared/types.js';

export async function registerSourceRoutes(app: FastifyInstance, db: AppDb) {
  app.get('/api/sources', async () => {
    const rows = db.select().from(sheetSources).orderBy(desc(sheetSources.createdAt)).all();
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      spreadsheetId: row.spreadsheetId,
      sheetName: row.sheetName,
      createdAt: row.createdAt,
    }));
  });

  app.post<{ Body: CreateSheetSourceInput }>('/api/sources', async (request, reply) => {
    const { name, spreadsheetId, sheetName } = request.body ?? {};

    if (!name?.trim() || !spreadsheetId?.trim()) {
      return reply.status(400).send({ error: 'name and spreadsheetId are required' });
    }

    const createdAt = new Date().toISOString();
    const inserted = db
      .insert(sheetSources)
      .values({
        name: name.trim(),
        spreadsheetId: spreadsheetId.trim(),
        sheetName: sheetName?.trim() || 'Sheet1',
        createdAt,
      })
      .returning()
      .get();

    return {
      id: inserted.id,
      name: inserted.name,
      spreadsheetId: inserted.spreadsheetId,
      sheetName: inserted.sheetName,
      createdAt: inserted.createdAt,
    };
  });
}
