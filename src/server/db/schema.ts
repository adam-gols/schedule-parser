import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const sheetSources = sqliteTable('sheet_sources', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  spreadsheetId: text('spreadsheet_id').notNull(),
  sheetName: text('sheet_name').notNull().default('Sheet1'),
  createdAt: text('created_at').notNull(),
});

export type SheetSourceRow = typeof sheetSources.$inferSelect;
export type NewSheetSourceRow = typeof sheetSources.$inferInsert;
