import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { ResponseObject } from '../../basic/response-object';
import { MatchesService } from '../services/matches.service';
import { MatchStageFilterEnum } from '../services/model/match-stage-filter.enum';
import { MatchesModel } from '../services/model/matches-service.model';
import { MatchesQueryRequest } from './request/matches-query.request';

@ApiTags('world-cup')
@Controller('world-cup')
export class MatchesController extends AbstractController {
  constructor(private readonly matchesService: MatchesService) {
    super();
  }

  @Get('matches')
  @ApiOperation({ summary: 'World Cup - Match details component' })
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
  @ApiQuery({ name: 'stage', required: false, enum: MatchStageFilterEnum })
  public async getMatches(
    @Query() request: MatchesQueryRequest,
  ): Promise<ResponseObject<MatchesModel>> {
    return this.createOkResponse(await this.matchesService.getMatches(request.lang, request.stage));
  }
}
