import { Injectable, HttpStatus } from '@nestjs/common';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { AdminService } from '../../admin/admin.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { LanguageEnum } from '../../basic/model/language.enum';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';

interface MatchCurrentStatsTeam {
  id: string;
  name: string;
  strategy: string;
  formation: string;
  coachName: string;
  coachProfile: string;
}

interface MatchCurrentStatsSummary {
  teamGoals: number;
  opponentGoals: number;
  teamYellowCards: number;
  teamRedCards: number;
  opponentYellowCards: number;
  opponentRedCards: number;
}

interface MatchCurrentStatsEvent {
  statId: number;
  minute: number;
  turn: number;
  eventType: string;
  zone: string;
  action: string;
  teamId: string;
  teamName: string;
  playerName: string;
  playerPosition: string;
  cardType: string | null;
  isGoal: boolean;
  message: string;
  creationDate: string;
}

interface MatchCurrentStatsResponse {
  matchId: string;
  isActive: boolean;
  isFinished: boolean;
  minute: number;
  turn: number;
  score: string;
  team: MatchCurrentStatsTeam;
  opponent: MatchCurrentStatsTeam;
  summary: MatchCurrentStatsSummary;
  events: MatchCurrentStatsEvent[];
}

interface LiveEventsTeamApiItem {
  id: string;
  name: string;
  strategy: string;
  strategyLabel: string;
  formation: string;
  coachName: string;
  coachProfile: string;
}

interface LiveEventsSummaryApiItem {
  teamGoals: number;
  opponentGoals: number;
  teamYellowCards: number;
  teamRedCards: number;
  opponentYellowCards: number;
  opponentRedCards: number;
  totalGoals: number;
}

interface LiveEventFeedApiItem {
  statId: number;
  minute: number;
  minuteLabel: string;
  turn: number;
  type: string;
  style: 'goal' | 'yellow' | 'red' | 'sub' | 'info';
  icon: string;
  text: string;
  teamId: string | null;
  teamName: string | null;
  playerName: string | null;
}

export interface LiveEventsApiResponse {
  teamId: string;
  lang: string;
  matchId: string;
  isActive: boolean;
  isFinished: boolean;
  minute: number;
  turn: number;
  zone: string | null;
  zoneLabel: string;
  score: string;
  team: LiveEventsTeamApiItem;
  opponent: LiveEventsTeamApiItem;
  summary: LiveEventsSummaryApiItem;
  playerOfMatch: null;
  events: LiveEventFeedApiItem[];
}

const FINAL_MATCH_UNAVAILABLE_RULE: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_FINAL_MATCH_UNAVAILABLE,
  message: 'Todavía no hay una final iniciada o jugada en el Mundial actual.',
  statusCode: HttpStatus.CONFLICT,
};

const LIVE_EVENTS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: FINAL_MATCH_UNAVAILABLE_RULE,
  [HttpStatus.CONFLICT]: FINAL_MATCH_UNAVAILABLE_RULE,
};

const LIVE_EVENTS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_FINAL_MATCH_FETCH_FAILED,
  message: 'No se pudieron cargar los eventos de la final.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class LiveEventsService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  async getLiveEvents(lang?: string): Promise<LiveEventsApiResponse> {
    try {
      const activeLang = this.resolveLang(lang);
      const raw = await this.worldCupFeatureApiService.getMatchCurrentStats(activeLang) as unknown as MatchCurrentStatsResponse;
      const rawEvents = [...(raw.events ?? [])].sort(
        (a, b) => a.minute - b.minute || a.statId - b.statId,
      );

      const events: LiveEventFeedApiItem[] = rawEvents.map(
        (event: MatchCurrentStatsEvent) => {
          const typeStr = event.eventType ?? 'INFO';
          let style: 'goal' | 'yellow' | 'red' | 'sub' | 'info' = 'info';
          let icon = 'ℹ️';

          if (event.isGoal) {
            style = 'goal';
            icon = '⚽';
          } else if (event.cardType === 'YELLOW') {
            style = 'yellow';
            icon = '🟨';
          } else if (event.cardType === 'RED') {
            style = 'red';
            icon = '🟥';
          } else if (typeStr.includes('SUB')) {
            style = 'sub';
            icon = '🔄';
          } else if (typeStr.includes('FOUL')) {
            icon = '🦵';
          } else if (
            typeStr.includes('ATTACK') ||
            typeStr.includes('CORNER') ||
            typeStr.includes('CROSS') ||
            typeStr.includes('KICKOFF')
          ) {
            icon = '⚡';
          }

          return {
            statId: event.statId ?? 0,
            minute: event.minute ?? 0,
            minuteLabel: `${event.minute ?? 0}'`,
            turn: event.turn ?? 0,
            type: typeStr,
            style,
            icon,
            text: this.replaceMessageTokens(event.message ?? '', event),
            teamId: event.teamId ?? null,
            teamName: event.teamName ?? null,
            playerName: event.playerName ?? null,
          };
        },
      );

      const isInProgress = Boolean(raw.isActive) && !raw.isFinished;
      const zone = isInProgress ? rawEvents[rawEvents.length - 1]?.zone ?? null : null;

      return {
        teamId: raw.team?.id ?? '',
        lang: activeLang,
        matchId: raw.matchId ?? '',
        isActive: raw.isActive ?? false,
        isFinished: raw.isFinished ?? false,
        minute: raw.minute ?? 0,
        turn: raw.turn ?? 0,
        zone,
        zoneLabel: zone ? this.getZoneLabel(zone, activeLang) : '',
        score: raw.score ?? '0-0',
        team: {
          id: raw.team?.id ?? '',
          name: raw.team?.name ?? '',
          strategy: raw.team?.strategy ?? '',
          strategyLabel: raw.team?.strategy ?? '',
          formation: raw.team?.formation ?? '',
          coachName: raw.team?.coachName ?? '',
          coachProfile: raw.team?.coachProfile ?? '',
        },
        opponent: {
          id: raw.opponent?.id ?? '',
          name: raw.opponent?.name ?? '',
          strategy: raw.opponent?.strategy ?? '',
          strategyLabel: raw.opponent?.strategy ?? '',
          formation: raw.opponent?.formation ?? '',
          coachName: raw.opponent?.coachName ?? '',
          coachProfile: raw.opponent?.coachProfile ?? '',
        },
        summary: {
          teamGoals: raw.summary?.teamGoals ?? 0,
          opponentGoals: raw.summary?.opponentGoals ?? 0,
          teamYellowCards: raw.summary?.teamYellowCards ?? 0,
          opponentYellowCards: raw.summary?.opponentYellowCards ?? 0,
          teamRedCards: raw.summary?.teamRedCards ?? 0,
          opponentRedCards: raw.summary?.opponentRedCards ?? 0,
          totalGoals: (raw.summary?.teamGoals ?? 0) + (raw.summary?.opponentGoals ?? 0),
        },
        playerOfMatch: null,
        events,
      };
    } catch (error) {
      throw ErrorUtils.mapWorldCupApiError(error, LIVE_EVENTS_API_ERROR_STATUS_MAP, LIVE_EVENTS_API_ERROR_FALLBACK);
    }
  }

  private replaceMessageTokens(
    message: string,
    event: MatchCurrentStatsEvent,
  ): string {
    return message
      .replaceAll('{teamName}', event.teamName ?? '')
      .replaceAll('{team.id}', event.teamId ?? '')
      .replaceAll('{playerName}', event.playerName ?? '')
      .replaceAll('{minute}', String(event.minute ?? ''));
  }

  private getZoneLabel(zone: string, lang: LanguageEnum): string {
    const isEs = lang === LanguageEnum.ES;
    const labels: Record<string, string> = {
      DEFENSE_THIRD: isEs ? 'Defensa' : 'Defense',
      MIDFIELD: isEs ? 'Mediocampo' : 'Midfield',
      ATTACK_THIRD: isEs ? 'Ataque' : 'Attack',
      BOX: isEs ? 'Área' : 'Box',
    };
    return labels[zone] ?? zone;
  }
}
