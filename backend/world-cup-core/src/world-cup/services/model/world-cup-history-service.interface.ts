export interface WorldCupDetailApiItem {
  worldCupId: string;
  edition: number;
  status: string;
  hasActiveFinal: boolean;
  selectedTeamId: string | null;
  selectedTeamName: string | null;
  finalHomeTeamId: string | null;
  finalHomeTeamName: string | null;
  finalAwayTeamId: string | null;
  finalAwayTeamName: string | null;
  finalMatchId: string | null;
  createdAt: string;
  updatedAt: string;
}
