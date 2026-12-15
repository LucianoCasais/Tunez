import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { LanguageEnum } from '../../../basic/model/language.enum';
import { MatchStageFilterEnum } from '../../services/model/match-stage-filter.enum';

export class MatchesQueryRequest {
  @ApiPropertyOptional({ enum: [LanguageEnum.ES, LanguageEnum.EN], default: LanguageEnum.ES })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEnum(LanguageEnum)
  lang?: LanguageEnum;

  @ApiPropertyOptional({ enum: MatchStageFilterEnum, default: MatchStageFilterEnum.ALL })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsEnum(MatchStageFilterEnum)
  stage?: MatchStageFilterEnum;
}
