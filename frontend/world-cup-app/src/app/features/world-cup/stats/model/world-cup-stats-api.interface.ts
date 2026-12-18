export interface StatsPlacementApiItem {
  teamId: string;
  teamName: string;
}

export interface StatsLeaderboardApiItem {
  playerName: string;
  teamId: string;
  teamName: string;
  value: number;
}

export interface StatsAwardApiItem {
  code: string;
  title: string;
  winnerName: string;
  teamId: string;
  teamName: string;
  reason: string;
}

export interface WorldCupStatsApiResponse {
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  champion: StatsPlacementApiItem | null;
  runnerUp: StatsPlacementApiItem | null;
  thirdPlace: StatsPlacementApiItem | null;
  topScorers: StatsLeaderboardApiItem[];
  topAssists: StatsLeaderboardApiItem[];
  cards: {
    totalYellowCards: number;
    totalRedCards: number;
  };
}
