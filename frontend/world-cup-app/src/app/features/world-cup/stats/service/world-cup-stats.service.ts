import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, finalize, forkJoin, map, of } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { UiVisualsService } from '../../../../core/services/ui-visuals.service';
import {
  StatsAwardApiItem,
  StatsLeaderboardApiItem,
  StatsPlacementApiItem,
  WorldCupStatsApiResponse,
} from '../model/world-cup-stats-api.interface';
import {
  StatsAwardItem,
  StatsLeaderboardItem,
  StatsPodiumItem,
  WorldCupStatsViewModel,
} from '../model/world-cup-stats-view-model.interface';

@Injectable({ providedIn: 'root' })
export class WorldCupStatsService extends BaseApiService {
  private readonly uiVisuals = inject(UiVisualsService);

  private readonly pageState: WorldCupStatsViewModel = {
    loading: true,
    errorMessage: '',
    showNoDataState: false,
    totalMatches: 0,
    totalGoals: 0,
    avgGoalsPerMatch: 0,
    totalYellowCards: 0,
    totalRedCards: 0,
    podium: [],
    topScorers: [],
    topAssists: [],
    awards: [],
  };

  public get vm(): WorldCupStatsViewModel {
    return this.pageState;
  }

  public loadStatsAndAwards(): Observable<void> {
    this.pageState.loading = true;
    this.pageState.errorMessage = '';
    this.pageState.showNoDataState = false;

    return forkJoin({
      stats: this.get<WorldCupStatsApiResponse>('/world-cup/current/stats'),
      awards: this.get<StatsAwardApiItem[]>('/world-cup/current/awards'),
    }).pipe(
      map(({ stats, awards }) => this.applyStats(stats.data, awards.data)),
      catchError((error: HttpErrorResponse) => {
        if (this.isStatsUnavailableError(error)) {
          this.pageState.showNoDataState = true;
          return of(undefined);
        }

        this.pageState.errorMessage = 'No se pudieron cargar las estadísticas del Mundial.';
        return of(undefined);
      }),
      finalize(() => (this.pageState.loading = false)),
    );
  }

  private applyStats(stats: WorldCupStatsApiResponse, awards: StatsAwardApiItem[]): void {
    this.pageState.totalMatches = stats.totalMatches;
    this.pageState.totalGoals = stats.totalGoals;
    this.pageState.avgGoalsPerMatch = stats.avgGoalsPerMatch;
    this.pageState.totalYellowCards = stats.cards.totalYellowCards;
    this.pageState.totalRedCards = stats.cards.totalRedCards;
    this.pageState.podium = [
      ...this.toPodiumItem('CHAMPION', 'Campeón', stats.champion),
      ...this.toPodiumItem('RUNNER_UP', 'Subcampeón', stats.runnerUp),
      ...this.toPodiumItem('THIRD_PLACE', 'Tercer Puesto', stats.thirdPlace),
    ];
    this.pageState.topScorers = this.toLeaderboard(stats.topScorers);
    this.pageState.topAssists = this.toLeaderboard(stats.topAssists);
    this.pageState.awards = awards.map((award) => this.toAwardItem(award));
  }

  private toPodiumItem(
    place: StatsPodiumItem['place'],
    placeLabel: string,
    team: StatsPlacementApiItem | null,
  ): StatsPodiumItem[] {
    if (!team) {
      return [];
    }

    return [
      {
        place,
        placeLabel,
        medal: this.uiVisuals.getFinalChatMessageIcon(place),
        teamId: team.teamId,
        teamName: team.teamName,
        flag: this.uiVisuals.getTeamFlag(team.teamId),
      },
    ];
  }

  private toLeaderboard(items: StatsLeaderboardApiItem[]): StatsLeaderboardItem[] {
    return items.map((item, index) => ({
      ...item,
      rank: index + 1,
      teamFlag: this.uiVisuals.getTeamFlag(item.teamId),
    }));
  }

  private toAwardItem(award: StatsAwardApiItem): StatsAwardItem {
    return {
      ...award,
      icon: this.uiVisuals.getAwardIcon(award.code),
      teamFlag: this.uiVisuals.getTeamFlag(award.teamId),
    };
  }

  private isStatsUnavailableError(error: HttpErrorResponse): boolean {
    return error?.error?.responseMessage?.messageCode === 'WC_STATS_UNAVAILABLE';
  }
}
