import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Max, Min } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  author: string;

  @IsString()
  @IsNotEmpty()
  isbn: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsUrl()
  coverUrl?: string;

  @IsString()
  @IsNotEmpty()
  genreId: string;

  @IsInt()
  @Min(1)
  copiesTotal: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  publishedYear?: number;
}
