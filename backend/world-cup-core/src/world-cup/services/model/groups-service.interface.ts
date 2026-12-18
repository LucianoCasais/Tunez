export interface GroupTeamApiItem {
  teamId: string;
  teamName: string;
  confederation: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  position: number;
  isQualified: boolean;
  isBestThird: boolean;
}

export interface GroupApiItem {
  group: string;
  teams: GroupTeamApiItem[];
}

export interface GroupTeamModel extends GroupTeamApiItem {
  isSelectedTeam: boolean;
}

export interface GroupModel {
  group: string;
  teams: GroupTeamModel[];
}

export interface GroupsResponseModel {
  teamId: string;
  selectedGroup: string | null;
  groups: GroupModel[];
}
