export type HealthResponse = {
  status: 'ok';
  app: string;
  env: string;
};

export type SheetSource = {
  id: number;
  name: string;
  spreadsheetId: string;
  sheetName: string;
  createdAt: string;
};

export type CreateSheetSourceInput = {
  name: string;
  spreadsheetId: string;
  sheetName: string;
};

export type SyncProvider = {
  id: string;
  name: string;
  description: string;
  available: boolean;
  unavailableReason?: string;
};

export type KahunaCompetitionSummary = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
};

export type KahunaCompetitionsResponse = {
  tenant: { id: string; name: string };
  competitions: KahunaCompetitionSummary[];
};

export type KahunaSyncResult = {
  competitionId: string;
  competitionTitle: string;
  matchCount: number;
  created: number;
  updated: number;
  skipped: number;
};

/** Writable Airtable field names for the `ScheduleScout` table. */
export type AirtableScheduleFields = {
  'Game ID': string;
  'Stream Date': string;
  'Scheduled Start Time': string;
  'Site Name': string;
  'TEAM 1': string;
  'TEAM 2': string;
  'TEAM 1 SCORE'?: string;
  'TEAM 2 SCORE'?: string;
  'SCHEDULE NOTES': string;
  DIVISION: string;
  Status: string;
};
