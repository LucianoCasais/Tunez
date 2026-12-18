import { HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import { GroupModel, GroupsResponseModel } from './model/groups-service.interface';

const GROUPS_UNAVAILABLE_RULE: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_GROUPS_UNAVAILABLE,
  message: 'Todavía no hay un Mundial simulado.',
  statusCode: HttpStatus.CONFLICT,
};

const GROUPS_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: GROUPS_UNAVAILABLE_RULE,
  [HttpStatus.CONFLICT]: GROUPS_UNAVAILABLE_RULE,
};

const GROUPS_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_GROUPS_FETCH_FAILED,
  message: 'No se pudo cargar la fase de grupos.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class GroupsService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getGroups(): Promise<GroupsResponseModel> {
    try {
      const teamId = this.getCurrentTeamId();
      const apiGroups = await this.worldCupFeatureApiService.getCurrentGroups();

      const groups: GroupModel[] = apiGroups.map(({ group, teams }) => ({
        group,
        teams: teams.map((team) => ({ ...team, isSelectedTeam: team.teamId === teamId })),
      }));

      const selectedGroup =
        groups.find(({ teams }) => teams.some((team) => team.isSelectedTeam))?.group ?? null;

      return { teamId, selectedGroup, groups };
    } catch (error) {
      throw ErrorUtils.mapWorldCupApiError(error, GROUPS_API_ERROR_STATUS_MAP, GROUPS_API_ERROR_FALLBACK);
    }
  }
}
