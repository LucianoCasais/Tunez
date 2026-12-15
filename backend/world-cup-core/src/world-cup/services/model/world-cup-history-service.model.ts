import { LanguageEnum } from '../../../basic/model/language.enum';

export class HistoricalPodiumTeamModel {
  public teamId: string;
  public teamName: string;
  public hasData: boolean;

  constructor(data: HistoricalPodiumTeamModel) {
    this.teamId = data.teamId;
    this.teamName = data.teamName;
    this.hasData = data.hasData;
  }
}

export class HistoricalPlayerHighlightModel {
  public playerName: string;
  public teamId: string;
  public teamName: string;
  public value: number;
  public hasData: boolean;

  constructor(data: HistoricalPlayerHighlightModel) {
    this.playerName = data.playerName;
    this.teamId = data.teamId;
    this.teamName = data.teamName;
    this.value = data.value;
    this.hasData = data.hasData;
  }
}

export class HistoricalFairPlayHighlightModel {
  public teamId: string;
  public teamName: string;
  public fairPlayPoints: number;
  public yellowCards: number;
  public redCards: number;
  public fairPlayRank: number;
  public totalRankedTeams: number;
  public hasData: boolean;

  constructor(data: HistoricalFairPlayHighlightModel) {
    this.teamId = data.teamId;
    this.teamName = data.teamName;
    this.fairPlayPoints = data.fairPlayPoints;
    this.yellowCards = data.yellowCards;
    this.redCards = data.redCards;
    this.fairPlayRank = data.fairPlayRank;
    this.totalRankedTeams = data.totalRankedTeams;
    this.hasData = data.hasData;
  }
}

export class HistoricalWorldCupModel {
  public worldCupId: string;
  public worldCupIdShort: string;
  public finalPlayedAt: string | null;
  public edition: number;
  public editionLabel: string;
  public status: string;
  public statusLabel: string;
  public champion: HistoricalPodiumTeamModel;
  public runnerUp: HistoricalPodiumTeamModel;
  public thirdPlace: HistoricalPodiumTeamModel;
  public fourthPlace: HistoricalPodiumTeamModel;
  public totalMatches: number;
  public totalGoals: number;
  public avgGoalsPerMatch: number;
  public yellowCards: number;
  public redCards: number;
  public finalScoreLabel: string;
  public finalResolutionLabel: string;
  public topScorer: HistoricalPlayerHighlightModel;
  public topAssist: HistoricalPlayerHighlightModel;
  public fairPlay: HistoricalFairPlayHighlightModel;
  public worstFairPlay: HistoricalFairPlayHighlightModel;

  constructor(data: HistoricalWorldCupModel) {
    this.worldCupId = data.worldCupId;
    this.worldCupIdShort = data.worldCupIdShort;
    this.finalPlayedAt = data.finalPlayedAt;
    this.edition = data.edition;
    this.editionLabel = data.editionLabel;
    this.status = data.status;
    this.statusLabel = data.statusLabel;
    this.champion = data.champion;
    this.runnerUp = data.runnerUp;
    this.thirdPlace = data.thirdPlace;
    this.fourthPlace = data.fourthPlace;
    this.totalMatches = data.totalMatches;
    this.totalGoals = data.totalGoals;
    this.avgGoalsPerMatch = data.avgGoalsPerMatch;
    this.yellowCards = data.yellowCards;
    this.redCards = data.redCards;
    this.finalScoreLabel = data.finalScoreLabel;
    this.finalResolutionLabel = data.finalResolutionLabel;
    this.topScorer = data.topScorer;
    this.topAssist = data.topAssist;
    this.fairPlay = data.fairPlay;
    this.worstFairPlay = data.worstFairPlay;
  }
}

export class WorldCupHistoryModel {
  public teamId: string;
  public lang: LanguageEnum;
  public totalWorldCups: number;
  public worldCups: HistoricalWorldCupModel[];

  constructor(data: WorldCupHistoryModel) {
    this.teamId = data.teamId;
    this.lang = data.lang;
    this.totalWorldCups = data.totalWorldCups;
    this.worldCups = data.worldCups;
  }
}
