import { Component, OnInit } from '@angular/core';
import { APP_ROUTES } from '../../../core/constants/app-routes';
import { HistoricalWorldCupItem } from './model/world-cup-history-api.interface';
import { WorldCupHistoryViewModel } from './model/world-cup-history-view-model.interface';
import { WorldCupHistoryService } from './service/world-cup-history.service';

type PodiumKey = 'champion' | 'runnerUp' | 'thirdPlace' | 'fourthPlace';

@Component({
  selector: 'app-world-cup-history-page',
  standalone: false,
  templateUrl: './world-cup-history.component.html',
  styleUrls: ['./world-cup-history.component.css'],
})
export class WorldCupHistoryPageComponent implements OnInit {
  readonly simulateRoute = `/${APP_ROUTES.worldCup.simulate}`;

  readonly podiumPlaces: ReadonlyArray<{ key: PodiumKey; medal: string; label: string }> = [
    { key: 'champion', medal: '🥇', label: 'Campeón' },
    { key: 'runnerUp', medal: '🥈', label: 'Subcampeón' },
    { key: 'thirdPlace', medal: '🥉', label: 'Tercer puesto' },
    { key: 'fourthPlace', medal: '4️⃣', label: 'Cuarto puesto' },
  ];

  constructor(private readonly worldCupHistoryService: WorldCupHistoryService) {}

  get pageState(): WorldCupHistoryViewModel {
    return this.worldCupHistoryService.getViewModel();
  }

  ngOnInit(): void {
    this.worldCupHistoryService.initialize();
  }

  trackByWorldCupId(_: number, worldCup: HistoricalWorldCupItem): string {
    return worldCup.worldCupId;
  }

  isSelectedTeam(teamId: string | null | undefined): boolean {
    return !!teamId && teamId === this.pageState.teamId;
  }

  plural(count: number, singular: string, pluralForm: string): string {
    return `${count} ${count === 1 ? singular : pluralForm}`;
  }
}
