import { LanguageEnum } from '../../../basic/model/language.enum';
import { MatchStageFilterEnum } from './match-stage-filter.enum';

export class MatchStageFilterModel {
  public stage: MatchStageFilterEnum;
  public label: string;
  public count: number;

  constructor(data: { stage: MatchStageFilterEnum; label: string; count: number }) {
    this.stage = data.stage;
    this.label = data.label;
    this.count = data.count;
  }
}

export class MatchCardModel {
  public stage: string;
  public stageLabel: string;
  public groupName: string | null;
  public matchCode: string;
  public homeTeamId: string;
  public homeTeamName: string;
  public awayTeamId: string;
  public awayTeamName: string;
  public scoreLabel: string;
  public penaltyLabel: string | null;
  public resolution: string;
  public resolutionLabel: string;
  public isPending: boolean;
  public isSelectedTeamMatch: boolean;
  public winnerTeamId: string | null;
  public winnerTeamName: string | null;
  public playerOfMatchName: string | null;
  public playerOfMatchTeamId: string | null;
  public goalsSummary: string | null;
  public cardsSummary: string | null;

  constructor(data: {
    stage: string;
    stageLabel: string;
    groupName: string | null;
    matchCode: string;
    homeTeamId: string;
    homeTeamName: string;
    awayTeamId: string;
    awayTeamName: string;
    scoreLabel: string;
    penaltyLabel: string | null;
    resolution: string;
    resolutionLabel: string;
    isPending: boolean;
    isSelectedTeamMatch: boolean;
    winnerTeamId: string | null;
    winnerTeamName: string | null;
    playerOfMatchName: string | null;
    playerOfMatchTeamId: string | null;
    goalsSummary: string | null;
    cardsSummary: string | null;
  }) {
    this.stage = data.stage;
    this.stageLabel = data.stageLabel;
    this.groupName = data.groupName;
    this.matchCode = data.matchCode;
    this.homeTeamId = data.homeTeamId;
    this.homeTeamName = data.homeTeamName;
    this.awayTeamId = data.awayTeamId;
    this.awayTeamName = data.awayTeamName;
    this.scoreLabel = data.scoreLabel;
    this.penaltyLabel = data.penaltyLabel;
    this.resolution = data.resolution;
    this.resolutionLabel = data.resolutionLabel;
    this.isPending = data.isPending;
    this.isSelectedTeamMatch = data.isSelectedTeamMatch;
    this.winnerTeamId = data.winnerTeamId;
    this.winnerTeamName = data.winnerTeamName;
    this.playerOfMatchName = data.playerOfMatchName;
    this.playerOfMatchTeamId = data.playerOfMatchTeamId;
    this.goalsSummary = data.goalsSummary;
    this.cardsSummary = data.cardsSummary;
  }
}

export class MatchesModel {
  public teamId: string;
  public lang: LanguageEnum;
  public selectedStage: MatchStageFilterEnum;
  public availableStages: MatchStageFilterModel[];
  public totalMatches: number;
  public playedMatches: number;
  public pendingMatches: number;
  public matches: MatchCardModel[];

  constructor(data: {
    teamId: string;
    lang: LanguageEnum;
    selectedStage: MatchStageFilterEnum;
    availableStages: MatchStageFilterModel[];
    totalMatches: number;
    playedMatches: number;
    pendingMatches: number;
    matches: MatchCardModel[];
  }) {
    this.teamId = data.teamId;
    this.lang = data.lang;
    this.selectedStage = data.selectedStage;
    this.availableStages = data.availableStages;
    this.totalMatches = data.totalMatches;
    this.playedMatches = data.playedMatches;
    this.pendingMatches = data.pendingMatches;
    this.matches = data.matches;
  }
}
