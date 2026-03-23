import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class HateoasLink {
  @ApiProperty({ example: 'http://localhost:3000/api/v1/users/uuid' })
  href: string;

  @ApiPropertyOptional({ example: 'GET' })
  method?: string;

  @ApiPropertyOptional({ example: 'application/json' })
  type?: string;
}

export class HateoasLinks {
  [rel: string]: HateoasLink;
}

export class HateoasResponse<T> {
  @ApiProperty({ description: 'Resource data' })
  data: T;

  @ApiProperty({ type: () => HateoasLinks, description: 'HAL _links' })
  _links: HateoasLinks;
}

export class PaginationMeta {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 10 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNext: boolean;

  @ApiProperty({ example: false })
  hasPrev: boolean;
}

export class PaginatedHateoasResponse<T> {
  @ApiProperty({ description: 'Collection items', isArray: true })
  data: T[];

  @ApiProperty({ type: () => PaginationMeta })
  meta: PaginationMeta;

  @ApiProperty({ type: () => HateoasLinks })
  _links: HateoasLinks;
}
