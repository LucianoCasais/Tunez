import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import {
  normalizeNonNegativeNumber,
  normalizeNullableNumber,
  normalizeTeamId,
} from '../../basic/helpers/normalize.helper';
import { LanguageEnum } from '../../basic/model/language.enum';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import { MatchStageFilterEnum } from './model/match-stage-filter.enum';
import {
  WorldCupMatchApiItem,
  WorldCupMatchPlayerMinuteApiItem,
} from './model/matches-service.interface';
import { MatchCardModel, MatchesModel, MatchStageFilterModel } from './model/matches-service.model';

const MATCHES_UNAVAILABLE_MESSAGE =
  'World Cup matches are not available yet. Run simulation first.';

const MATCHES_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_MATCHES_UNAVAILABLE,
    message: MATCHES_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_MATCHES_UNAVAILABLE,
    message: MATCHES_UNAVAILABLE_MESSAGE,
    statusCode: HttpStatus.CONFLICT,
  },
};

const MATCHES_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_MATCHES_FETCH_FAILED,
  message: 'Unable to load matches from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

const STAGE_ORDER: MatchStageFilterEnum[] = [
  MatchStageFilterEnum.GROUP_STAGE,
  MatchStageFilterEnum.ROUND_OF_32,
  MatchStageFilterEnum.ROUND_OF_16,
  MatchStageFilterEnum.QUARTER_FINALS,
  MatchStageFilterEnum.SEMI_FINALS,
  MatchStageFilterEnum.THIRD_PLACE,
  MatchStageFilterEnum.FINAL,
];

const STAGE_LABELS: Record<string, Record<string, string>> = {
  es: {
    ALL: 'Todos',
    GROUP_STAGE: 'Fase de grupos',
    ROUND_OF_32: 'Dieciseisavos',
    ROUND_OF_16: 'Octavos de final',
    QUARTER_FINALS: 'Cuartos de final',
    SEMI_FINALS: 'Semifinales',
    THIRD_PLACE: 'Tercer puesto',
    FINAL: 'Final',
  },
  en: {
    ALL: 'All',
    GROUP_STAGE: 'Group Stage',
    ROUND_OF_32: 'Round of 32',
    ROUND_OF_16: 'Round of 16',
    QUARTER_FINALS: 'Quarter Finals',
    SEMI_FINALS: 'Semi Finals',
    THIRD_PLACE: '3rd Place',
    FINAL: 'Final',
  },
};

const RESOLUTION_LABELS: Record<string, Record<string, string>> = {
  es: {
    REGULAR_TIME: 'Tiempo reglamentario',
    EXTRA_TIME: 'Tiempo extra',
    PENALTIES: 'Penales',
    PENDING: 'Pendiente',
  },
  en: {
    REGULAR_TIME: 'Regular Time',
    EXTRA_TIME: 'Extra Time',
    PENALTIES: 'Penalties',
    PENDING: 'Pending',
  },
};

const PENDING_RESOLUTION = 'PENDING';

@Injectable()
export class MatchesService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getMatches(lang?: string, stage?: string): Promise<MatchesModel> {
    try {
      const resolvedLang = this.resolveLang(lang);
      const teamId = this.getCurrentTeamId();
      const selectedStage = this.parseStageFilter(stage);
      const apiMatches = await this.worldCupFeatureApiService.getCurrentMatches();
      const allMatches = this.sortByStage(Array.isArray(apiMatches) ? apiMatches : []);
      const visibleMatches =
        selectedStage === MatchStageFilterEnum.ALL
          ? allMatches
          : allMatches.filter((match) => this.normalizeStage(match?.stage) === selectedStage);
      const playedMatches = visibleMatches.filter((match) => !match?.isPending).length;

      return new MatchesModel({
        teamId,
        lang: resolvedLang,
        selectedStage,
        availableStages: this.buildStageFilters(allMatches, resolvedLang),
        totalMatches: visibleMatches.length,
        playedMatches,
        pendingMatches: visibleMatches.length - playedMatches,
        matches: visibleMatches.map((match) => this.mapMatchCard(match, teamId, resolvedLang)),
      });
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(error, MATCHES_API_ERROR_STATUS_MAP, MATCHES_API_ERROR_FALLBACK);
    }
  }

  private buildStageFilters(
    matches: WorldCupMatchApiItem[],
    lang: LanguageEnum,
  ): MatchStageFilterModel[] {
    return [MatchStageFilterEnum.ALL, ...STAGE_ORDER].map(
      (stage) =>
        new MatchStageFilterModel({
          stage,
          label: this.getStageLabel(stage, lang),
          count:
            stage === MatchStageFilterEnum.ALL
              ? matches.length
              : matches.filter((match) => this.normalizeStage(match?.stage) === stage).length,
        }),
    );
  }

  private mapMatchCard(
    match: WorldCupMatchApiItem,
    teamId: string,
    lang: LanguageEnum,
  ): MatchCardModel {
    const stage = this.normalizeStage(match?.stage);
    const isPending = Boolean(match?.isPending);
    const resolution = isPending
      ? PENDING_RESOLUTION
      : (match?.resolution ?? '').trim().toUpperCase() || 'REGULAR_TIME';
    const homeTeamId = normalizeTeamId(match?.homeTeamId) ?? '';
    const awayTeamId = normalizeTeamId(match?.awayTeamId) ?? '';

    return new MatchCardModel({
      stage,
      stageLabel: this.getStageLabel(stage, lang),
      groupName: match?.groupName?.trim() || null,
      matchCode: (match?.matchCode ?? '').trim(),
      homeTeamId,
      homeTeamName: (match?.homeTeamName ?? '').trim(),
      awayTeamId,
      awayTeamName: (match?.awayTeamName ?? '').trim(),
      scoreLabel: this.buildScoreLabel(match, isPending),
      penaltyLabel: this.buildPenaltyLabel(match, resolution),
      resolution,
      resolutionLabel: RESOLUTION_LABELS[lang]?.[resolution] ?? resolution,
      isPending,
      isSelectedTeamMatch: Boolean(teamId) && (homeTeamId === teamId || awayTeamId === teamId),
      winnerTeamId: isPending ? null : normalizeTeamId(match?.winnerTeamId, true),
      winnerTeamName: isPending ? null : match?.winnerTeamName?.trim() || null,
      playerOfMatchName: isPending ? null : match?.playerOfMatch?.playerName?.trim() || null,
      playerOfMatchTeamId: isPending ? null : normalizeTeamId(match?.playerOfMatch?.teamId, true),
      goalsSummary: isPending ? null : this.buildGoalsSummary(match),
      cardsSummary: isPending ? null : this.buildCardsSummary(match, lang),
    });
  }

  private buildScoreLabel(match: WorldCupMatchApiItem, isPending: boolean): string {
    if (isPending) {
      return '—';
    }

    const homeGoals = normalizeNonNegativeNumber(match?.homeGoals);
    const awayGoals = normalizeNonNegativeNumber(match?.awayGoals);
    return `${homeGoals}–${awayGoals}`;
  }

  private buildPenaltyLabel(match: WorldCupMatchApiItem, resolution: string): string | null {
    const homePenaltyGoals = normalizeNullableNumber(match?.homePenaltyGoals);
    const awayPenaltyGoals = normalizeNullableNumber(match?.awayPenaltyGoals);

    if (resolution !== 'PENALTIES' || homePenaltyGoals === null || awayPenaltyGoals === null) {
      return null;
    }

    return `(${homePenaltyGoals}–${awayPenaltyGoals} pen.)`;
  }

  private buildGoalsSummary(match: WorldCupMatchApiItem): string | null {
    const homeGoals = this.formatGoalDetails(match?.homeTeamGoalsDetails);
    const awayGoals = this.formatGoalDetails(match?.awayTeamGoalsDetails);

    if (!homeGoals && !awayGoals) {
      return null;
    }

    return `${homeGoals || '—'} / ${awayGoals || '—'}`;
  }

  private formatGoalDetails(details?: WorldCupMatchPlayerMinuteApiItem[]): string {
    return (Array.isArray(details) ? details : [])
      .filter((detail) => Boolean(detail?.playerName?.trim()))
      .sort((left, right) => (left.minute ?? 0) - (right.minute ?? 0))
      .map((detail) => `${detail.playerName.trim()} ${normalizeNonNegativeNumber(detail.minute)}'`)
      .join(' · ');
  }

  private buildCardsSummary(match: WorldCupMatchApiItem, lang: LanguageEnum): string | null {
    const yellowCards =
      normalizeNonNegativeNumber(match?.homeTeamTotalYellowCards) +
      normalizeNonNegativeNumber(match?.awayTeamTotalYellowCards);
    const redCards =
      normalizeNonNegativeNumber(match?.homeTeamTotalRedCards) +
      normalizeNonNegativeNumber(match?.awayTeamTotalRedCards);

    if (yellowCards === 0 && redCards === 0) {
      return null;
    }

    const isEnglish = lang === LanguageEnum.EN;
    const parts: string[] = [];

    if (yellowCards > 0) {
      parts.push(
        isEnglish
          ? `${yellowCards} yellow`
          : `${yellowCards} ${yellowCards === 1 ? 'amarilla' : 'amarillas'}`,
      );
    }

    if (redCards > 0) {
      parts.push(isEnglish ? `${redCards} red` : `${redCards} ${redCards === 1 ? 'roja' : 'rojas'}`);
    }

    return parts.join(' · ');
  }

  private sortByStage(matches: WorldCupMatchApiItem[]): WorldCupMatchApiItem[] {
    const stagePriority = (match: WorldCupMatchApiItem): number => {
      const index = STAGE_ORDER.indexOf(this.normalizeStage(match?.stage) as MatchStageFilterEnum);
      return index === -1 ? STAGE_ORDER.length : index;
    };

    return [...matches].sort((left, right) => stagePriority(left) - stagePriority(right));
  }

  private parseStageFilter(stage?: string): MatchStageFilterEnum {
    const normalizedStage = this.normalizeStage(stage) || MatchStageFilterEnum.ALL;
    return Object.values(MatchStageFilterEnum).includes(normalizedStage as MatchStageFilterEnum)
      ? (normalizedStage as MatchStageFilterEnum)
      : MatchStageFilterEnum.ALL;
  }

  private normalizeStage(stage?: string): string {
    return (stage ?? '').trim().toUpperCase();
  }

  private getStageLabel(stage: string, lang: LanguageEnum): string {
    return STAGE_LABELS[lang]?.[stage] ?? stage;
  }
}
