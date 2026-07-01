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
