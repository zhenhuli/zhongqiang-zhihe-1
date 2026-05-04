import { IsOptional, IsIn, IsPositive, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class ImageQueryDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsIn(['landscape', 'portrait', 'square'])
  orientation?: 'landscape' | 'portrait' | 'square';

  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  width?: number;

  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  height?: number;

  @IsOptional()
  @IsIn(['cover', 'contain', 'fill', 'inside', 'outside'])
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';

  @IsOptional()
  @IsIn(['json', 'image'])
  returnType?: 'json' | 'image';

  @IsOptional()
  @IsIn(['jpeg', 'jpg', 'png', 'webp'])
  format?: 'jpeg' | 'jpg' | 'png' | 'webp';
}
