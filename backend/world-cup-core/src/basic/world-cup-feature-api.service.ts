import { Injectable, Logger } from '@nestjs/common';
import { AdminService } from '../admin/admin.service';
import { AbstractBaseService } from './abstract-base.service';
import { LanguageEnum } from './model/language.enum';
import { WorldCupApiService } from './world-cup-api.service';
import type { GameDictionaryApiResponse, SquadPlayerApiItem } from '../teams/services/model/squad-service.interface';
import type { TeamHistoryApiResponse } from '../teams/services/model/team-history-service.interface';
import type {CurrentWorldCupApiResponse,TeamCatalogApiItem,TeamStatsApiResponse,} from '../world-cup/services/model/simulation-service.interface';
import type { HistoricalRivalApiItem } from '../teams/services/model/rivals-service.interface';
import { CoachApiItem, CoachProfileApiItem, FormationApiItem, StrategyApiItem } from 'src/teams/services/model/coach-service.interface';
import { TournamentStatsData,AwardItem, PlayerStatsItem } from '../world-cup/services/model/stats-awards.interface';
import type { GroupApiItem } from '../world-cup/services/model/groups-service.interface';
import type { WorldCupMatchApiItem } from '../world-cup/services/model/matches-service.interface';
import type { WorldCupDetailApiItem } from '../world-cup/services/model/world-cup-history-service.interface';
import { MatchStrategyApiItem, MatchFormationApiItem, SelectMatchStrategyApiResponse, SelectMatchFormationApiResponse } from '../match/services/helpers/match-tactics.interface';
import { CoachingStrategyCatalogItemApiResponse } from 'src/teams/services/model/coach-service-model';
import { MatchResponse } from '../match/services/helpers/play-final.interface';
import { MatchSquadApiResponse } from 'src/match/services/helpers/team-state.interface';


@Injectable()
export class WorldCupFeatureApiService extends AbstractBaseService {
  constructor(
    worldCupApiService: WorldCupApiService,
    adminService: AdminService
  ) {
    super(adminService, worldCupApiService);
  }

  public getCurrentTeamId(): string {
    return super.getCurrentTeamId();
  }

  public getCurrentLang(): LanguageEnum {
    return super.getCurrentLang();
  }

  public async getTeamPlayers(teamId: string, lang?: string): Promise<SquadPlayerApiItem[]> {
    return this.getEndpointData<SquadPlayerApiItem[]>(`/teams/${teamId}/players`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getGameDictionary(lang?: string): Promise<GameDictionaryApiResponse> {
    return this.getEndpointData<GameDictionaryApiResponse>('/reference/game-dictionary', {
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamHistory(teamId: string, lang?: string): Promise<TeamHistoryApiResponse> {
    return this.getEndpointData<TeamHistoryApiResponse>(`/teams/${teamId}/history`, {
      lang: this.resolveLang(lang),
    });
  }

  public async listTeams(teamId?: string, name?: string): Promise<TeamCatalogApiItem[]> {
    return this.getEndpointData<TeamCatalogApiItem[]>('/teams', {
      teamId: teamId?.trim().toLowerCase(),
      name: name?.trim(),
    });
  }

  public async getTeamStats(teamId: string, lang?: string): Promise<TeamStatsApiResponse> {
    return this.getEndpointData<TeamStatsApiResponse>(`/teams/${teamId}/stats`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getAllStrategies(lang?: string): Promise<CoachingStrategyCatalogItemApiResponse[]> {
    return this.getEndpointData<CoachingStrategyCatalogItemApiResponse[]>(`/match/strategies`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getCurrentWorldCup(lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.getEndpointData<CurrentWorldCupApiResponse>('/world-cup/current', {
      lang: this.resolveLang(lang),
    });
  }

  public async simulateWorldCup(teamId: string, lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.postEndpointData<CurrentWorldCupApiResponse>('/world-cup/simulate', {
      teamId: teamId?.trim().toLowerCase(),
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamJourney(teamId: string, lang?: string): Promise<unknown> {
    return this.getEndpointData<unknown>(`/world-cup/current/teams/${teamId}/journey`, {
      lang: this.resolveLang(lang),
    }); 
  }     

  public async getHistoricalRivals(teamId: string): Promise<HistoricalRivalApiItem[]> {
    const path = `/teams/${teamId.toLowerCase()}/rivals`;
    return this.getEndpointData<HistoricalRivalApiItem[]>(path);
  }

  public async getTeamDetailById(teamId: string): Promise<any> {
    return this.getEndpointData<any>('/teams', {
      teamId: teamId.trim().toLowerCase(),
    });
  }
  public async getTeamCoaching(teamId: string): Promise<CoachApiItem> {
    return this.getEndpointData<CoachApiItem>(`/teams/coaches`, {
      teamId: teamId
    });
  }

  public async getTeamStrategy(teamId: string): Promise<StrategyApiItem> {
    return this.getEndpointData<StrategyApiItem>(`/teams/${teamId}/strategy`, {
      teamId: teamId
    });
  }

  public async getTeamFormation(teamId: string): Promise<FormationApiItem> {
    return this.getEndpointData<FormationApiItem>(`/teams/${teamId}/formation`, {
      teamId: teamId
    });
  }

  public async getTeamCoachProfile(lang?: string): Promise<CoachProfileApiItem> {
    return this.getEndpointData<CoachProfileApiItem>('/reference/coach-profiles', {
      lang: this.resolveLang(lang),
    });
  }

  
  public async getCurrentGroups(): Promise<GroupApiItem[]> {
    return this.getEndpointData<GroupApiItem[]>('/world-cup/current/groups');
  }

  public async getCurrentMatches(): Promise<WorldCupMatchApiItem[]> {
    return this.getEndpointData<WorldCupMatchApiItem[]>('/world-cup/current/matches');
  }

  public async getWorldCupHistoryIds(): Promise<string[]> {
    return this.getEndpointData<string[]>('/world-cup/history');
  }

  public async getWorldCupById(worldCupId: string): Promise<WorldCupDetailApiItem> {
    return this.getEndpointData<WorldCupDetailApiItem>(`/world-cup/${encodeURIComponent(worldCupId)}`);
  }

  public async getWorldCupStatsById(worldCupId: string): Promise<TournamentStatsData> {
    return this.getEndpointData<TournamentStatsData>(`/world-cup/${encodeURIComponent(worldCupId)}/stats`);
  }

  public async getWorldCupMatchesById(worldCupId: string): Promise<WorldCupMatchApiItem[]> {
    return this.getEndpointData<WorldCupMatchApiItem[]>(`/world-cup/${encodeURIComponent(worldCupId)}/matches`);
  }


  public async startFinal(teamId: string, lang?: string): Promise<any> {
    return this.postEndpointData('/match/start-final', {
      teamId,
      lang: this.resolveLang(lang),
    });
    
  }

  public async playMatch(matchId: string, selectedOption: string, lang?: string): Promise<MatchResponse> {
   return  this.postEndpointData<any>('/match/play', {
      matchId,
      selectedOption,
      lang: this.resolveLang(lang),
    });
   
  }


  public async getMatchStrategies(lang?: string): Promise<MatchStrategyApiItem[]> {
    return this.getEndpointData<MatchStrategyApiItem[]>('/match/strategies', {
      lang: this.resolveLang(lang),
    });
  }

  public async getMatchFormations(lang?: string): Promise<MatchFormationApiItem[]> {
    return this.getEndpointData<MatchFormationApiItem[]>('/match/formations', {
      lang: this.resolveLang(lang),
    });
  }


  public async selectMatchStrategy(teamId: string,  strategy: string,  lang?: string ): Promise<SelectMatchStrategyApiResponse> {
    return this.postEndpointData<SelectMatchStrategyApiResponse>('/match/select-strategy', {
      teamId: teamId.trim().toLowerCase(),
      strategy,
      lang: this.resolveLang(lang),
    });
  }

    public async resetTeamTactics(teamId: string): Promise<any> {
    return this.postEndpointData('/match/reset-team-tactics', {
      teamId: teamId.trim().toLowerCase()
    });
  }



  public async selectMatchFormation(
    teamId: string, 
    formation: string, 
    lang?: string
  ): Promise<SelectMatchFormationApiResponse> {
    return this.postEndpointData<SelectMatchFormationApiResponse>('/match/select-formation', {
      teamId: teamId.trim().toLowerCase(),
      formation,
      lang: this.resolveLang(lang),
    });
  }


  public async getTournamentStats(lang?: string): Promise<TournamentStatsData> {
    return this.getEndpointData<TournamentStatsData>('/world-cup/current/stats', {
      lang: this.resolveLang(lang),
    });
  }

  public async getTournamentAwards(lang?: string): Promise<AwardItem[]> {
    return this.getEndpointData<AwardItem[]>('/world-cup/current/awards', {
      lang: this.resolveLang(lang),
    });
  }

  public async getPlayerDetailedStats(teamId?: string): Promise<PlayerStatsItem[]> {
    return this.getEndpointData<PlayerStatsItem[]>('/world-cup/current/player-stats', {
      teamId: teamId?.trim().toLowerCase(),
    });
  }
  
  public async  getMatchCurrentStats(lang?: string): Promise<MatchResponse> {
    return this.getEndpointData<MatchResponse>('/match/current/stats', {
      lang: this.resolveLang(lang),
    });
  }
  
  public async getTeamState(matchId: string, lang?: string): Promise<MatchSquadApiResponse> {
    return this.getEndpointData<MatchSquadApiResponse>(`/match/${matchId}/squad`, {
      matchId: matchId.trim().toLowerCase(),
      lang: this.resolveLang(lang),
    });
  }
}