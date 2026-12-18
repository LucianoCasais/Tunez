import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { ResponseObject } from '../../basic/response-object';
import { CurrentWorldCupQueryRequest } from '../../world-cup/controllers/request/current-world-cup-query.request';
import { LiveEventsApiResponse, LiveEventsService } from '../services/live-events.service';

@ApiTags('final-match')
@Controller('final-match')
export class LiveEventsController extends AbstractController {
  constructor(private readonly liveEventsService: LiveEventsService) {
    super();
  }

  @Get('live-events')
  @ApiOperation({ summary: 'Obtener eventos en vivo de la final' })
  @ApiResponse({ status: 200, description: 'Eventos obtenidos correctamente.' })
  @ApiResponse({ status: 409, description: 'Todavía no hay una final iniciada o jugada.' })
  async getLiveEvents(
    @Query() request: CurrentWorldCupQueryRequest,
  ): Promise<ResponseObject<LiveEventsApiResponse>> {
    return this.createOkResponse(await this.liveEventsService.getLiveEvents(request.lang));
  }
}
