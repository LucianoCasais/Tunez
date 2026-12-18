import { StatsAwardApiItem, StatsLeaderboardApiItem } from './world-cup-stats-api.interface';

export interface StatsPodiumItem {
  place: 'CHAMPION' | 'RUNNER_UP' | 'THIRD_PLACE';
  placeLabel: string;
  medal: string;
  teamId: string;
  teamName: string;
  flag: string;
}

export interface StatsLeaderboardItem extends StatsLeaderboardApiItem {
  rank: number;
  teamFlag: string;
}

export interface StatsAwardItem extends StatsAwardApiItem {
  icon: string;
  teamFlag: string;
}

export interface WorldCupStatsViewModel {
  loading: boolean;
  errorMessage: string;
  showNoDataState: boolean;
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  totalYellowCards: number;
  totalRedCards: number;
  podium: StatsPodiumItem[];
  topScorers: StatsLeaderboardItem[];
  topAssists: StatsLeaderboardItem[];
  awards: StatsAwardItem[];
}
