import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { ResponseObject } from '../../basic/response-object';
import { StatsAwardsService } from '../services/stats-awards.service';
import { AwardModel, PlayerStatsItem, TournamentStatsData } from '../services/model/stats-awards.interface';
import { CurrentWorldCupQueryRequest } from './request/current-world-cup-query.request';

@ApiTags('world-cup')
@Controller('world-cup')
export class StatsAwardsController extends AbstractController {
  constructor(private readonly statsAwardsService: StatsAwardsService) {
    super();
  }

  @Get('current/stats')
  @ApiOperation({ summary: 'Obtener estadísticas agregadas del torneo' })
  @ApiResponse({ status: 200, description: 'Estadísticas obtenidas.' })
  @ApiResponse({ status: 409, description: 'Todavía no se jugó la final.' })
  public async getStats(): Promise<ResponseObject<TournamentStatsData>> {
    return this.createOkResponse(await this.statsAwardsService.getStats());
  }

  @Get('current/awards')
  @ApiOperation({ summary: 'Obtener la galería de premios individuales de la copa' })
  @ApiResponse({ status: 200, description: 'Premios obtenidos.' })
  @ApiResponse({ status: 409, description: 'Todavía no se jugó la final.' })
  public async getAwards(
    @Query() request: CurrentWorldCupQueryRequest,
  ): Promise<ResponseObject<AwardModel[]>> {
    return this.createOkResponse(await this.statsAwardsService.getAwards(request.lang));
  }

  @Get('current/player-stats')
  @ApiOperation({ summary: 'Obtener estadísticas detalladas por jugador' })
  public async getPlayerStats(): Promise<ResponseObject<PlayerStatsItem[]>> {
    return this.createOkResponse(await this.statsAwardsService.getPlayerStats());
  }
}
