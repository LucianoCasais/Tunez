import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { LanguageEnum } from '../../../basic/model/language.enum';

export class CoachQueryRequest {

    @ApiPropertyOptional({ enum: [LanguageEnum.ES, LanguageEnum.EN], default: LanguageEnum.ES })
    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
    @IsEnum(LanguageEnum)
    lang?: LanguageEnum;

}

export class SaveStrategyRequest extends CoachQueryRequest {

    @ApiProperty({ example: 'ATTACK' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString()
    @IsNotEmpty()
    strategy: string;
}

export class SaveFormationRequest extends CoachQueryRequest {

    @ApiProperty({ example: '4-4-2' })
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    @IsString()
    @IsNotEmpty()
    formation: string;
}
