import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { JourneyService } from '../services/journey.service';
import { CurrentWorldCupQueryRequest } from './request/current-world-cup-query.request';

@ApiTags('World Cup Journey')
@Controller('world-cup/journey')
export class JourneyController extends AbstractController {
  constructor(private readonly journeyService: JourneyService) {
    super();
  }

  @Get()
  @ApiOperation({ summary: 'Obtener el camino del equipo seleccionado' })
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
  @ApiResponse({ status: 200, description: 'Camino del equipo retornado exitosamente.' })
  @ApiResponse({ status: 404, description: 'El camino del equipo no está disponible.' })
  async getJourney(@Query() request: CurrentWorldCupQueryRequest) {
    return this.createOkResponse(await this.journeyService.getTeamJourney(request.lang));
  }
}
