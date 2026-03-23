import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  HATEOAS_LINKS_KEY,
  HateoasLinkDef,
} from '../decorators/hateoas-links.decorator';

@Injectable()
export class HateoasInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const linkDefs = this.reflector.getAllAndOverride<HateoasLinkDef[]>(
      HATEOAS_LINKS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!linkDefs?.length) return next.handle();

    const req = context.switchToHttp().getRequest<Request>();
    const baseUrl = `${req.protocol}://${req.get('host')}/api`;

    return next.handle().pipe(
      map((payload) => {
        // payload can be a single resource or { data, meta } for paginated
        const isPaginated =
          payload !== null &&
          typeof payload === 'object' &&
          'data' in payload &&
          'meta' in payload;

        const resourceId = isPaginated
          ? undefined
          : (payload?.id ?? req.params?.id);

        const buildLinks = (id?: string) => {
          const links: Record<string, { href: string; method?: string }> = {};

          for (const def of linkDefs) {
            const href = id
              ? `${baseUrl}${def.path.replace(':id', id)}`
              : `${baseUrl}${def.path}`;

            links[def.rel] = { href, method: def.method };
          }

          return links;
        };

        if (isPaginated) {
          const { data, meta } = payload;
          const { page, limit, total, totalPages } = meta;

          const collectionLinks: Record<string, { href: string; method?: string }> = {};
          const basePath = linkDefs.find((l) => l.rel === 'collection')?.path
            ?? linkDefs[0].path.replace('/:id', '');

          collectionLinks['self'] = { href: `${baseUrl}${basePath}?page=${page}&limit=${limit}`, method: 'GET' };
          if (page > 1)
            collectionLinks['prev'] = { href: `${baseUrl}${basePath}?page=${page - 1}&limit=${limit}`, method: 'GET' };
          if (page < totalPages)
            collectionLinks['next'] = { href: `${baseUrl}${basePath}?page=${page + 1}&limit=${limit}`, method: 'GET' };
          collectionLinks['first'] = { href: `${baseUrl}${basePath}?page=1&limit=${limit}`, method: 'GET' };
          collectionLinks['last'] = { href: `${baseUrl}${basePath}?page=${totalPages}&limit=${limit}`, method: 'GET' };

          return { data, meta, _links: collectionLinks };
        }

        return {
          data: payload,
          _links: buildLinks(resourceId),
        };
      }),
    );
  }
}
