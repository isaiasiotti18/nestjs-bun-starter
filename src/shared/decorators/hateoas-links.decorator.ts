import { SetMetadata } from '@nestjs/common';

export const HATEOAS_LINKS_KEY = 'hateoas:links';

export interface HateoasLinkDef {
  rel: string;
  /** Path relative to API base, supports :id placeholder */
  path: string;
  method?: string;
}

/**
 * Decorate a controller method with the HATEOAS links that
 * should be injected into its response.
 *
 * @example
 * \@HateoasLinks([
 *   { rel: 'self', path: '/v1/users/:id', method: 'GET' },
 *   { rel: 'update', path: '/v1/users/:id', method: 'PATCH' },
 *   { rel: 'delete', path: '/v1/users/:id', method: 'DELETE' },
 *   { rel: 'collection', path: '/v1/users', method: 'GET' },
 * ])
 */
export const HateoasLinks = (links: HateoasLinkDef[]) =>
  SetMetadata(HATEOAS_LINKS_KEY, links);
