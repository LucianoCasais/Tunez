import { Component, OnInit } from '@angular/core';
import { APP_ROUTES } from '../../../core/constants/app-routes';
import { MatchCardApiItem, MatchStageCode } from './model/matches-api.interface';
import { MatchesViewModel } from './model/matches-view-model.interface';
import { MatchesService } from './service/matches.service';

@Component({
  selector: 'app-matches-page',
  standalone: false,
  templateUrl: './matches.component.html',
  styleUrls: ['./matches.component.css'],
})
export class MatchesPageComponent implements OnInit {
  readonly simulateRoute = `/${APP_ROUTES.worldCup.simulate}`;

  constructor(private readonly matchesService: MatchesService) {}

  get pageState(): MatchesViewModel {
    return this.matchesService.getViewModel();
  }

  get hasSelectedTeamMatches(): boolean {
    return this.pageState.matches.some((match) => match.isSelectedTeamMatch);
  }

  ngOnInit(): void {
    this.matchesService.initialize();
  }

  onStageChange(stage: MatchStageCode): void {
    this.matchesService.setStage(stage);
  }

  trackByMatchCode(_: number, match: MatchCardApiItem): string {
    return match.matchCode;
  }

  getSummaryText(total: number, played: number, pending: number): string {
    const plural = (count: number, singular: string, pluralForm: string) =>
      `${count} ${count === 1 ? singular : pluralForm}`;

    return [
      plural(total, 'partido', 'partidos'),
      plural(played, 'jugado', 'jugados'),
      plural(pending, 'pendiente', 'pendientes'),
    ].join(' · ');
  }

  getCardCaption(match: MatchCardApiItem): string {
    if (match.groupName) {
      return `Grupo ${match.groupName} · ${match.matchCode}`;
    }

    return this.pageState.selectedStage === 'ALL'
      ? `${match.stageLabel} · ${match.matchCode}`
      : match.matchCode;
  }
}
