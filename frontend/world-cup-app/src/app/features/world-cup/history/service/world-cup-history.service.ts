import { Injectable, inject } from '@angular/core';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  finalize,
  map,
  of,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { UiVisualsService } from '../../../../core/services/ui-visuals.service';
import { AdminService } from '../../../../shared/admin/service/admin.service';
import {
  HistoricalFairPlayHighlightItem,
  HistoricalPlayerHighlightItem,
  HistoricalPodiumTeamItem,
  HistoricalWorldCupItem,
  WorldCupHistoryApiResponse,
} from '../model/world-cup-history-api.interface';
import { WorldCupHistoryViewModel } from '../model/world-cup-history-view-model.interface';

@Injectable({ providedIn: 'root' })
export class WorldCupHistoryService extends BaseApiService {
  private readonly adminService = inject(AdminService);
  private readonly uiVisualsService = inject(UiVisualsService);
  private readonly reloadSubject = new Subject<void>();

  private readonly pageState: WorldCupHistoryViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    showNoDataState: false,
    teamId: '',
    selectedTeamLabel: '',
    totalWorldCups: 0,
    worldCups: [],
  };

  private hasInitialized = false;

  getViewModel(): WorldCupHistoryViewModel {
    return this.pageState;
  }

  initialize(): void {
    if (this.hasInitialized) {
      this.reloadSubject.next();
      return;
    }

    this.hasInitialized = true;
    this.pageState.lang = this.getCurrentLang();
    this.pageState.selectedTeamLabel = this.adminService.getCurrentTeam()?.name ?? '';

    this.adminService.currentTeam$.subscribe((team) => {
      this.pageState.selectedTeamLabel = team?.name ?? '';
    });

    combineLatest([
      this.appContextService.currentTeamId$,
      this.appContextService.lang$,
      this.appContextService.worldCupRefresh$,
      this.reloadSubject.pipe(startWith(undefined)),
    ])
      .pipe(switchMap(() => this.loadHistory()))
      .subscribe();
  }

  private loadHistory(): Observable<void> {
    const lang = this.getCurrentLang();
    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    return this.get<WorldCupHistoryApiResponse>('/world-cup/history', { lang }).pipe(
      map((response) => response?.data),
      tap((data) => {
        this.pageState.teamId = data?.teamId ?? '';
        this.pageState.worldCups = (data?.worldCups ?? []).map((worldCup) => this.decorateWorldCup(worldCup));
        this.pageState.totalWorldCups = this.pageState.worldCups.length;
        this.pageState.showNoDataState = this.pageState.totalWorldCups === 0;
      }),
      map(() => undefined),
      catchError(() => {
        this.pageState.worldCups = [];
        this.pageState.totalWorldCups = 0;
        this.pageState.showNoDataState = false;
        this.pageState.errorMessage = 'No se pudo cargar el historial de Mundiales.';
        return of(undefined);
      }),
      finalize(() => (this.pageState.loading = false)),
    );
  }

  private decorateWorldCup(worldCup: HistoricalWorldCupItem): HistoricalWorldCupItem {
    return {
      ...worldCup,
      champion: this.decoratePodiumTeam(worldCup.champion),
      runnerUp: this.decoratePodiumTeam(worldCup.runnerUp),
      thirdPlace: this.decoratePodiumTeam(worldCup.thirdPlace),
      fourthPlace: this.decoratePodiumTeam(worldCup.fourthPlace),
      topScorer: this.decorateTeamHighlight(worldCup.topScorer),
      topAssist: this.decorateTeamHighlight(worldCup.topAssist),
      fairPlay: this.decorateTeamHighlight(worldCup.fairPlay),
      worstFairPlay: this.decorateTeamHighlight(worldCup.worstFairPlay),
    };
  }

  private decoratePodiumTeam(team: HistoricalPodiumTeamItem): HistoricalPodiumTeamItem {
    return { ...team, flag: team?.hasData ? this.uiVisualsService.getTeamFlag(team.teamId) : '' };
  }

  private decorateTeamHighlight<T extends HistoricalPlayerHighlightItem | HistoricalFairPlayHighlightItem>(
    highlight: T,
  ): T {
    return {
      ...highlight,
      teamFlag: highlight?.hasData ? this.uiVisualsService.getTeamFlag(highlight.teamId) : '',
    };
  }
}
