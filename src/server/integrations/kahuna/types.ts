export type KahunaPaginated<T> = {
  docs: T[];
  totalDocs: number;
  limit: number;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  nextPage: number | null;
};

export type KahunaTenant = {
  id: string;
  name: string;
};

export type KahunaTagList = {
  id: string;
  name: string;
};

export type KahunaCompetition = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  tagLists?: KahunaTagList[] | string[];
};

export type KahunaTag = {
  id: string;
  name: string;
  tagList: string;
};

export type KahunaTeam = {
  id: string;
  name: string;
};

export type KahunaLocation = {
  relationTo: 'venues' | 'subvenues';
  value: { id: string; name: string } | null;
};

export type KahunaDisplayMetadata = {
  id: string;
  key: string;
  value: string;
};

export type KahunaMatch = {
  id: string;
  date: string;
  date_tz?: string;
  team1: KahunaTeam | string;
  team2: KahunaTeam | string;
  location?: KahunaLocation | null;
  tags?: KahunaTag[] | string[];
  displayMetadata?: KahunaDisplayMetadata[];
  externalMapping?: {
    provider?: string;
    externalId?: string;
    secondaryExternalId?: string;
    modifiedAfterSync?: boolean;
  };
  status?: string;
  team1Score?: number | null;
  team2Score?: number | null;
  competition?: KahunaCompetition | string;
};
