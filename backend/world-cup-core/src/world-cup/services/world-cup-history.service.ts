import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ErrorUtils } from '../../basic/error/error.utils';
import { normalizeDecimal, normalizeNonNegativeNumber } from '../../basic/helpers/normalize.helper';
import { LanguageEnum } from '../../basic/model/language.enum';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import { WorldCupMatchApiItem } from './model/matches-service.interface';
import { BaseTeamPlacement, LeaderboardItem, TournamentStatsData } from './model/stats-awards.interface';
import { WorldCupDetailApiItem } from './model/world-cup-history-service.interface';
import {
  HistoricalFairPlayHighlightModel,
  HistoricalPlayerHighlightModel,
  HistoricalPodiumTeamModel,
  HistoricalWorldCupModel,
  WorldCupHistoryModel,
} from './model/world-cup-history-service.model';

const HISTORY_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_HISTORY_FETCH_FAILED,
  message: 'Unable to load World Cup history from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

const ENDED_STATUS = 'ENDED';

const HISTORY_BATCH_SIZE = 4;

const STAGE_RANK: Record<string, number> = {
  GROUP_STAGE: 1,
  ROUND_OF_32: 2,
  ROUND_OF_16: 3,
  QUARTER_FINALS: 4,
  SEMI_FINALS: 5,
  THIRD_PLACE: 6,
  FINAL: 7,
};

const STATUS_LABELS: Record<string, Record<string, string>> = {
  es: { READY_FOR_FINAL: 'Final pendiente', FINAL_ACTIVE: 'Final en juego', ENDED: 'Finalizado' },
  en: { READY_FOR_FINAL: 'Final pending', FINAL_ACTIVE: 'Final in progress', ENDED: 'Completed' },
};

const RESOLUTION_LABELS: Record<string, Record<string, string>> = {
  es: { REGULAR_TIME: 'Tiempo reglamentario', EXTRA_TIME: 'Tiempo extra', PENALTIES: 'Penales' },
  en: { REGULAR_TIME: 'Regular Time', EXTRA_TIME: 'Extra Time', PENALTIES: 'Penalties' },
};

const TEXTS: Record<string, { edition: string; finalNotPlayed: string }> = {
  es: { edition: 'Edición', finalNotPlayed: 'Final no disputada' },
  en: { edition: 'Edition', finalNotPlayed: 'Final not played' },
};

const WORLD_CUP_NAME: Record<string, string> = { es: 'Mundial', en: 'World Cup' };

interface FairPlayRow {
  teamId: string;
  teamName: string;
  yellowCards: number;
  redCards: number;
  fairPlayPoints: number;
  reachedKnockout: boolean;
  bestStageRank: number;
}

interface WorldCupTotals {
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  yellowCards: number;
  redCards: number;
}

@Injectable()
export class WorldCupHistoryService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getHistory(lang?: string): Promise<WorldCupHistoryModel> {
    try {
      const resolvedLang = this.resolveLang(lang);
      const apiIds = await this.worldCupFeatureApiService.getWorldCupHistoryIds();
      const worldCupIds = (Array.isArray(apiIds) ? apiIds : []).filter(
        (worldCupId) => typeof worldCupId === 'string' && worldCupId.trim().length > 0,
      );
      const worldCups: HistoricalWorldCupModel[] = [];

      for (let start = 0; start < worldCupIds.length; start += HISTORY_BATCH_SIZE) {
        const batch = worldCupIds.slice(start, start + HISTORY_BATCH_SIZE);
        const batchItems = await Promise.all(
          batch.map((worldCupId, offset) =>
            this.buildWorldCup(worldCupId, worldCupIds.length - (start + offset), resolvedLang),
          ),
        );
        worldCups.push(...batchItems);
      }

      return new WorldCupHistoryModel({
        teamId: this.getCurrentTeamId(),
        lang: resolvedLang,
        totalWorldCups: worldCups.length,
        worldCups,
      });
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(error, {}, HISTORY_API_ERROR_FALLBACK);
    }
  }

  private async buildWorldCup(
    worldCupId: string,
    edition: number,
    lang: LanguageEnum,
  ): Promise<HistoricalWorldCupModel> {
    const [detail, apiMatches] = await Promise.all([
      this.worldCupFeatureApiService.getWorldCupById(worldCupId),
      this.worldCupFeatureApiService.getWorldCupMatchesById(worldCupId),
    ]);
    const status = String(detail?.status ?? '').toUpperCase();
    const isEnded = status === ENDED_STATUS;
    const stats = isEnded
      ? await this.worldCupFeatureApiService.getWorldCupStatsById(worldCupId)
      : null;
    const playedMatches = (Array.isArray(apiMatches) ? apiMatches : []).filter(
      (match) => match && !match.isPending,
    );
    const fairPlayRanking = this.buildFairPlayRanking(playedMatches);
    const totals = stats ? this.mapStatsTotals(stats) : this.computeTotals(playedMatches);
    const finalMatch = playedMatches.find((match) => match.stage === 'FINAL') ?? null;
    const podium = stats
      ? {
          champion: this.mapPodiumTeam(stats.champion),
          runnerUp: this.mapPodiumTeam(stats.runnerUp),
          thirdPlace: this.mapPodiumTeam(stats.thirdPlace),
          fourthPlace: this.mapPodiumTeam(stats.fourthPlace),
        }
      : this.buildPartialPodium(playedMatches);

    return new HistoricalWorldCupModel({
      worldCupId,
      worldCupIdShort: worldCupId.split('-')[0],
      finalPlayedAt: isEnded ? detail?.updatedAt ?? null : null,
      edition,
      editionLabel: this.buildEditionLabel(detail, edition, lang),
      status,
      statusLabel: STATUS_LABELS[lang][status] ?? status,
      ...podium,
      ...totals,
      finalScoreLabel: this.buildFinalScoreLabel(finalMatch, detail, lang),
      finalResolutionLabel: finalMatch
        ? RESOLUTION_LABELS[lang][finalMatch.resolution] ?? finalMatch.resolution
        : STATUS_LABELS[lang][status] ?? status,
      topScorer: this.mapPlayerHighlight(stats?.topScorers),
      topAssist: this.mapPlayerHighlight(stats?.topAssists),
      fairPlay: this.mapFairPlayHighlight(fairPlayRanking, 0),
      worstFairPlay: this.mapFairPlayHighlight(fairPlayRanking, fairPlayRanking.length - 1),
    });
  }

  private buildEditionLabel(
    detail: WorldCupDetailApiItem | null,
    edition: number,
    lang: LanguageEnum,
  ): string {
    const editionText = `${TEXTS[lang].edition} ${edition}`;
    return detail?.edition ? `${WORLD_CUP_NAME[lang]} ${detail.edition} · ${editionText}` : editionText;
  }

  private buildFinalScoreLabel(
    finalMatch: WorldCupMatchApiItem | null,
    detail: WorldCupDetailApiItem | null,
    lang: LanguageEnum,
  ): string {
    if (!finalMatch) {
      const home = detail?.finalHomeTeamName;
      const away = detail?.finalAwayTeamName;
      return home && away ? `${home} vs ${away}` : TEXTS[lang].finalNotPlayed;
    }

    const score = `${finalMatch.homeTeamName} ${normalizeNonNegativeNumber(finalMatch.homeGoals)}–${normalizeNonNegativeNumber(finalMatch.awayGoals)} ${finalMatch.awayTeamName}`;
    const hasPenalties =
      typeof finalMatch.homePenaltyGoals === 'number' && typeof finalMatch.awayPenaltyGoals === 'number';
    return hasPenalties
      ? `${score} (${finalMatch.homePenaltyGoals}–${finalMatch.awayPenaltyGoals} pen.)`
      : score;
  }

  private mapStatsTotals(stats: TournamentStatsData): WorldCupTotals {
    return {
      totalMatches: normalizeNonNegativeNumber(stats.totalMatches),
      totalGoals: normalizeNonNegativeNumber(stats.totalGoals),
      avgGoalsPerMatch: normalizeDecimal(stats.avgGoalsPerMatch),
      yellowCards: normalizeNonNegativeNumber(stats.cards?.totalYellowCards),
      redCards: normalizeNonNegativeNumber(stats.cards?.totalRedCards),
    };
  }

  private computeTotals(playedMatches: WorldCupMatchApiItem[]): WorldCupTotals {
    const sum = (pick: (match: WorldCupMatchApiItem) => number | null | undefined) =>
      playedMatches.reduce((total, match) => total + normalizeNonNegativeNumber(pick(match)), 0);
    const totalGoals = sum((match) => match.homeGoals) + sum((match) => match.awayGoals);

    return {
      totalMatches: playedMatches.length,
      totalGoals,
      avgGoalsPerMatch: playedMatches.length ? normalizeDecimal(totalGoals / playedMatches.length) : 0,
      yellowCards:
        sum((match) => match.homeTeamTotalYellowCards) + sum((match) => match.awayTeamTotalYellowCards),
      redCards: sum((match) => match.homeTeamTotalRedCards) + sum((match) => match.awayTeamTotalRedCards),
    };
  }

  private buildPartialPodium(playedMatches: WorldCupMatchApiItem[]) {
    const thirdPlaceMatch = playedMatches.find((match) => match.stage === 'THIRD_PLACE');
    const winnerId = thirdPlaceMatch?.winnerTeamId;
    const isHomeWinner = winnerId === thirdPlaceMatch?.homeTeamId;

    return {
      champion: this.mapPodiumTeam(null),
      runnerUp: this.mapPodiumTeam(null),
      thirdPlace: this.mapPodiumTeam(
        winnerId ? { teamId: winnerId, teamName: thirdPlaceMatch.winnerTeamName ?? '' } : null,
      ),
      fourthPlace: this.mapPodiumTeam(
        winnerId
          ? {
              teamId: isHomeWinner ? thirdPlaceMatch.awayTeamId : thirdPlaceMatch.homeTeamId,
              teamName: isHomeWinner ? thirdPlaceMatch.awayTeamName : thirdPlaceMatch.homeTeamName,
            }
          : null,
      ),
    };
  }

  private mapPodiumTeam(placement?: BaseTeamPlacement | null): HistoricalPodiumTeamModel {
    return new HistoricalPodiumTeamModel({
      teamId: placement?.teamId ?? '',
      teamName: placement?.teamName ?? '',
      hasData: Boolean(placement?.teamId),
    });
  }

  private mapPlayerHighlight(leaders?: LeaderboardItem[] | null): HistoricalPlayerHighlightModel {
    const leader = Array.isArray(leaders) ? leaders[0] : undefined;
    const value = normalizeNonNegativeNumber(leader?.value);

    return new HistoricalPlayerHighlightModel({
      playerName: leader?.playerName ?? '',
      teamId: leader?.teamId ?? '',
      teamName: leader?.teamName ?? '',
      value,
      hasData: Boolean(leader?.playerName) && value > 0,
    });
  }

  private mapFairPlayHighlight(
    ranking: FairPlayRow[],
    index: number,
  ): HistoricalFairPlayHighlightModel {
    const row = ranking[index];

    return new HistoricalFairPlayHighlightModel({
      teamId: row?.teamId ?? '',
      teamName: row?.teamName ?? '',
      fairPlayPoints: row?.fairPlayPoints ?? 0,
      yellowCards: row?.yellowCards ?? 0,
      redCards: row?.redCards ?? 0,
      fairPlayRank: row ? index + 1 : 0,
      totalRankedTeams: ranking.length,
      hasData: Boolean(row),
    });
  }

  private buildFairPlayRanking(playedMatches: WorldCupMatchApiItem[]): FairPlayRow[] {
    const rowsByTeam = new Map<string, FairPlayRow>();
    const accumulate = (
      teamId: string,
      teamName: string,
      yellowCards: number,
      redCards: number,
      stage: string,
    ) => {
      if (!teamId) {
        return;
      }
      const row = rowsByTeam.get(teamId) ?? {
        teamId,
        teamName,
        yellowCards: 0,
        redCards: 0,
        fairPlayPoints: 0,
        reachedKnockout: false,
        bestStageRank: 0,
      };
      row.yellowCards += normalizeNonNegativeNumber(yellowCards);
      row.redCards += normalizeNonNegativeNumber(redCards);
      row.fairPlayPoints = row.yellowCards + row.redCards * 3;
      row.bestStageRank = Math.max(row.bestStageRank, STAGE_RANK[stage] ?? 0);
      row.reachedKnockout = row.reachedKnockout || stage !== 'GROUP_STAGE';
      rowsByTeam.set(teamId, row);
    };

    for (const match of playedMatches) {
      accumulate(match.homeTeamId, match.homeTeamName, match.homeTeamTotalYellowCards, match.homeTeamTotalRedCards, match.stage);
      accumulate(match.awayTeamId, match.awayTeamName, match.awayTeamTotalYellowCards, match.awayTeamTotalRedCards, match.stage);
    }

    return Array.from(rowsByTeam.values())
      .filter((row) => row.reachedKnockout)
      .sort(
        (left, right) =>
          left.fairPlayPoints - right.fairPlayPoints ||
          left.redCards - right.redCards ||
          left.yellowCards - right.yellowCards ||
          right.bestStageRank - left.bestStageRank ||
          left.teamName.localeCompare(right.teamName),
      );
  }
}
