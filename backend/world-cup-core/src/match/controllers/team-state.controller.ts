import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { ResponseObject } from '../../basic/response-object';
import { CurrentWorldCupQueryRequest } from '../../world-cup/controllers/request/current-world-cup-query.request';
import { TeamStateService } from '../services/team-state.service';
import { TeamStateMappedResponse } from '../services/helpers/team-state.interface';

@ApiTags('final-match')
@Controller('final-match')
export class TeamStateController extends AbstractController {
  constructor(
    private readonly teamStateService: TeamStateService,
  ) {
    super();
  }

  @Get('team-state')
  @ApiOperation({ summary: 'Obtiene el estado de los equipos para la final.' })
  @ApiResponse({ status: 200, description: 'Estado de los equipos de la final en juego o de la última final jugada.' })
  @ApiResponse({ status: 409, description: 'Todavía no hay una final iniciada o jugada.' })
  public async getTeamState(
    @Query() request: CurrentWorldCupQueryRequest,
  ): Promise<ResponseObject<TeamStateMappedResponse>> {
    const teamState = await this.teamStateService.getTeamState(request.lang);
    return this.createOkResponse(teamState);
  }
}
