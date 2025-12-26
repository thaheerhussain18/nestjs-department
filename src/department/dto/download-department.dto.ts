import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, IsInt, IsEnum } from 'class-validator';
import { SORT_COLUMN } from '../interfaces/department.types';

export class DownloadDepartmentDto {
  @ApiProperty({ required: false, description: 'Search term for filtering' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, description: 'Status filter (0 or 1)' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false, description: 'Department name filter' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false, description: 'Department code filter' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ required: false, description: 'Description filter' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false, description: 'Column to sort by' })
  @IsOptional()
  @IsString()
  sort_by?: string;

  @ApiProperty({ 
    required: false, 
    type: String,
    enum: Object.values(SORT_COLUMN),
    description: 'Sort order (ASC or DESC)' 
  })
  @IsOptional()
  @IsEnum(SORT_COLUMN)
  order?: SORT_COLUMN;

  @ApiProperty({ 
    required: false, 
    description: 'Comma-separated column names to include in PDF',
    example: 'name,code,description,status'
  })
  @IsOptional()
  @IsString()
  columns?: string;

  @ApiProperty({ 
    required: true, 
    description: 'Whether to download as PDF',
    example: true
  })
  @Type(() => Boolean)
  @IsBoolean()
  isDownload: boolean;
}
