import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { UiVisualsService } from '../../../../core/services/ui-visuals.service';
import { JourneyViewModel } from '../model/journey-view-model.interface';
import { JourneyApiResponse } from '../model/journey-api.interface';

@Injectable({
  providedIn: 'root'
})
export class JourneyService extends BaseApiService {
  private readonly uiVisualsService = inject(UiVisualsService);

  private initialState: JourneyViewModel = {
    loading: false,
    error: false,
    noData: false,
    data: null
  };

  private pageState = new BehaviorSubject<JourneyViewModel>(this.initialState);

  getViewModel(): Observable<JourneyViewModel> {
    return this.pageState.asObservable();
  }

  loadJourney(): void {
    this.pageState.next({ ...this.initialState, loading: true });

    this.get<JourneyApiResponse>('/world-cup/journey', { lang: this.getCurrentLang() })
      .subscribe({
        next: (response) => {
          const data = response?.data ?? null;
          this.pageState.next({
            loading: false,
            error: false,
            noData: !data,
            data: data ? this.addFlags(data) : null
          });
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 409 || err.status === 404) {
            this.pageState.next({ ...this.initialState, noData: true });
          } else {
            this.pageState.next({ ...this.initialState, error: true });
          }
        }
      });
  }

  private addFlags(data: JourneyApiResponse): JourneyApiResponse {
    return {
      ...data,
      matches: (data.matches ?? []).map((match) => ({
        ...match,
        opponentFlag: this.uiVisualsService.getTeamFlag(match.opponentTeamId)
      }))
    };
  }
}
