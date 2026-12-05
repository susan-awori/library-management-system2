import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateSpaceDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsInt()
  @Min(1)
  @MaxLength(1000)
  capacity: number;

  @IsString()
  @IsNotEmpty()
  @Max(1000)
  description: string;
}
