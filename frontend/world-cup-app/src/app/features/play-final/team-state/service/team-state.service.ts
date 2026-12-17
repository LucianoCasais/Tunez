import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, combineLatest, finalize, map, of, switchMap, tap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { UiVisualsService } from '../../../../core/services/ui-visuals.service';
import { TeamStateApiResponse } from '../model/team-state-api.interface';
import { TeamStateViewModel } from '../model/team-state-view-model.interface';

@Injectable({ providedIn: 'root' })
export class TeamStateService extends BaseApiService {
    private readonly uiVisualsService = inject(UiVisualsService);

    private readonly pageState: TeamStateViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    showNoFinalState: false,
    data: null,
    };

    private hasInitialized = false;

    getViewModel(): TeamStateViewModel {
    return this.pageState;
    }

    initialize(): void {
    if (this.hasInitialized) {
    this.loadTeamState().subscribe();
    return;
    }

    this.hasInitialized = true;
    this.pageState.lang = this.getCurrentLang();

    combineLatest([
    this.appContextService.currentTeamId$,
    this.appContextService.lang$,
    this.appContextService.worldCupRefresh$,
    this.appContextService.finalMatchRefresh$,
    ])
    .pipe(
        tap(([, lang]) => (this.pageState.lang = lang === 'en' ? 'en' : 'es')),
        switchMap(() => this.loadTeamState()),
    )
    .subscribe();
    }

    refresh(): void {
    this.loadTeamState().subscribe();
    }

    private loadTeamState(): Observable<void> {
    const lang = this.getCurrentLang();
    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    return this.get<TeamStateApiResponse>('/final-match/team-state', { lang }).pipe(
    map((response) => response?.data),
    tap((data) => {
        this.pageState.data = data ? this.normalizeData(data) : null;
        this.pageState.showNoFinalState = !data;
    }),
    map(() => undefined as void),
    catchError((error: HttpErrorResponse) => {
        this.pageState.data = null;
        if (this.isTeamStateUnavailableError(error)) {
        this.pageState.showNoFinalState = true;
        return of(undefined);
        }
        this.pageState.showNoFinalState = false;
        this.pageState.errorMessage = 'No se pudo cargar el estado del equipo. Intenta nuevamente.';
        return of(undefined);
    }),
    finalize(() => (this.pageState.loading = false)),
    );
    }

    private isTeamStateUnavailableError(error: HttpErrorResponse): boolean {
    return error?.error?.responseMessage?.messageCode === 'WC_TEAM_STATE_UNAVAILABLE';
    }

    private normalizeData(data: TeamStateApiResponse): TeamStateApiResponse {
    return {
    ...data,
    team: {
        ...data.team,
        flag: this.uiVisualsService.getTeamFlag(data.team?.id),
    },
    opponent: {
        ...data.opponent,
        flag: this.uiVisualsService.getTeamFlag(data.opponent?.id),
    },
    };
    }
}
