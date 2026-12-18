import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import {
  AwardModel,
  PlayerStatsItem,
  TournamentStatsData,
} from './model/stats-awards.interface';

const STATS_UNAVAILABLE_RULE: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_STATS_UNAVAILABLE,
  message: 'Las estadísticas y los premios estarán disponibles luego de disputar la final.',
  statusCode: HttpStatus.CONFLICT,
};

const STATS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: STATS_UNAVAILABLE_RULE,
  [HttpStatus.CONFLICT]: STATS_UNAVAILABLE_RULE,
};

const STATS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_STATS_FETCH_FAILED,
  message: 'No se pudieron cargar las estadísticas del Mundial.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

const AWARD_TITLES: Record<string, Record<string, string>> = {
  es: {
    GOLDEN_BALL: 'Balón de Oro',
    GOLDEN_BOOT: 'Bota de Oro',
    SILVER_BOOT: 'Bota de Plata',
    BRONZE_BOOT: 'Bota de Bronce',
    GOLDEN_GLOVE: 'Guante de Oro',
    FAIR_PLAY: 'Juego Limpio',
  },
  en: {
    GOLDEN_BALL: 'Golden Ball',
    GOLDEN_BOOT: 'Golden Boot',
    SILVER_BOOT: 'Silver Boot',
    BRONZE_BOOT: 'Bronze Boot',
    GOLDEN_GLOVE: 'Golden Glove',
    FAIR_PLAY: 'Fair Play',
  },
};

@Injectable()
export class StatsAwardsService extends AbstractBaseService {
  constructor(
    private readonly featureApi: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getStats(): Promise<TournamentStatsData> {
    try {
      return await this.featureApi.getTournamentStats();
    } catch (error) {
      throw ErrorUtils.mapWorldCupApiError(error, STATS_API_ERROR_STATUS_MAP, STATS_API_ERROR_FALLBACK);
    }
  }

  public async getAwards(lang?: string): Promise<AwardModel[]> {
    const activeLang = this.resolveLang(lang);

    try {
      const awards = await this.featureApi.getTournamentAwards(activeLang);
      return awards.map((award) => ({
        ...award,
        title: AWARD_TITLES[activeLang][award.code] ?? award.code.replace(/_/g, ' '),
      }));
    } catch (error) {
      throw ErrorUtils.mapWorldCupApiError(error, STATS_API_ERROR_STATUS_MAP, STATS_API_ERROR_FALLBACK);
    }
  }

  public async getPlayerStats(): Promise<PlayerStatsItem[]> {
    try {
      return await this.featureApi.getPlayerDetailedStats(this.getCurrentTeamId());
    } catch (error) {
      throw ErrorUtils.mapWorldCupApiError(error, STATS_API_ERROR_STATUS_MAP, STATS_API_ERROR_FALLBACK);
    }
  }
}
