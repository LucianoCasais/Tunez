import { HttpErrorResponse } from '@angular/common/http';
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
import { MatchCardApiItem, MatchStageCode, MatchesApiResponse } from '../model/matches-api.interface';
import { MatchesViewModel } from '../model/matches-view-model.interface';

@Injectable({ providedIn: 'root' })
export class MatchesService extends BaseApiService {
  private readonly adminService = inject(AdminService);
  private readonly uiVisualsService = inject(UiVisualsService);
  private readonly reloadSubject = new Subject<void>();

  private readonly pageState: MatchesViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    showNoSimulationState: false,
    selectedTeamLabel: '',
    selectedStage: 'ALL',
    stages: [],
    totalMatches: 0,
    playedMatches: 0,
    pendingMatches: 0,
    matches: [],
  };

  private hasInitialized = false;

  getViewModel(): MatchesViewModel {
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
      .pipe(
        tap(([, lang]) => (this.pageState.lang = lang === 'en' ? 'en' : 'es')),
        switchMap(() => this.loadMatches()),
      )
      .subscribe();
  }

  setStage(stage: MatchStageCode): void {
    this.pageState.selectedStage = stage;
    this.reloadSubject.next();
  }

  private loadMatches(): Observable<void> {
    const lang = this.getCurrentLang();
    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    return this.get<MatchesApiResponse>('/world-cup/matches', {
      lang,
      stage: this.pageState.selectedStage,
    }).pipe(
      map((response) => response?.data),
      tap((data) => {
        const tournamentMatches = data?.availableStages?.find((stage) => stage.stage === 'ALL')?.count ?? 0;

        this.pageState.selectedStage = data?.selectedStage ?? this.pageState.selectedStage;
        this.pageState.stages = data?.availableStages ?? [];
        this.pageState.totalMatches = data?.totalMatches ?? 0;
        this.pageState.playedMatches = data?.playedMatches ?? 0;
        this.pageState.pendingMatches = data?.pendingMatches ?? 0;
        this.pageState.matches = (data?.matches ?? []).map((match) => this.decorateMatch(match));
        this.pageState.showNoSimulationState = tournamentMatches === 0;
      }),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        this.clearMatches();

        if (this.isMatchesUnavailableError(error)) {
          this.pageState.showNoSimulationState = true;
          return of(undefined);
        }

        this.pageState.showNoSimulationState = false;
        this.pageState.errorMessage = 'No se pudieron cargar los partidos del Mundial.';
        return of(undefined);
      }),
      finalize(() => (this.pageState.loading = false)),
    );
  }

  private decorateMatch(match: MatchCardApiItem): MatchCardApiItem {
    return {
      ...match,
      homeFlag: this.uiVisualsService.getTeamFlag(match.homeTeamId),
      awayFlag: this.uiVisualsService.getTeamFlag(match.awayTeamId),
      winnerFlag: match.winnerTeamId ? this.uiVisualsService.getTeamFlag(match.winnerTeamId) : null,
      playerOfMatchFlag: match.playerOfMatchTeamId
        ? this.uiVisualsService.getTeamFlag(match.playerOfMatchTeamId)
        : null,
    };
  }

  private clearMatches(): void {
    this.pageState.stages = [];
    this.pageState.totalMatches = 0;
    this.pageState.playedMatches = 0;
    this.pageState.pendingMatches = 0;
    this.pageState.matches = [];
  }

  private isMatchesUnavailableError(error: HttpErrorResponse): boolean {
    const messageCode = (error?.error as { responseMessage?: { messageCode?: string } } | undefined)
      ?.responseMessage?.messageCode;

    return messageCode === 'WC_MATCHES_UNAVAILABLE';
  }
}
