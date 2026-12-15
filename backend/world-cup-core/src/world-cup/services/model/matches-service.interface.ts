export interface WorldCupMatchPlayerMinuteApiItem {
  playerName: string;
  minute: number;
}

export interface WorldCupMatchPlayerOfMatchApiItem {
  playerName: string;
  teamId: string;
  teamName: string;
}

export interface WorldCupMatchApiItem {
  stage: string;
  groupName: string | null;
  matchCode: string;
  homeTeamId: string;
  homeTeamName: string;
  awayTeamId: string;
  awayTeamName: string;
  homeGoals: number | null;
  awayGoals: number | null;
  homePenaltyGoals: number | null;
  awayPenaltyGoals: number | null;
  winnerTeamId: string | null;
  winnerTeamName: string | null;
  resolution: string;
  isPending: boolean;
  playerOfMatch: WorldCupMatchPlayerOfMatchApiItem | null;
  homeTeamTotalYellowCards: number;
  homeTeamTotalRedCards: number;
  awayTeamTotalYellowCards: number;
  awayTeamTotalRedCards: number;
  homeTeamGoalsDetails: WorldCupMatchPlayerMinuteApiItem[];
  awayTeamGoalsDetails: WorldCupMatchPlayerMinuteApiItem[];
}
