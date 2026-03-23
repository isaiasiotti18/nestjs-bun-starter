import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseInterceptors,
  ClassSerializerInterceptor,
} from "@nestjs/common";
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";
import { User } from "./entities/user.entity";
import { HateoasInterceptor } from "../../shared/interceptors/hateoas.interceptor";
import { HateoasLinks } from "../../shared/decorators/hateoas-links.decorator";
import {
  HateoasResponse,
  PaginatedHateoasResponse,
} from "../../shared/dto/hateoas-response.dto";

const USER_LINKS = [
  { rel: "self", path: "/v1/users/:id", method: "GET" },
  { rel: "update", path: "/v1/users/:id", method: "PATCH" },
  { rel: "delete", path: "/v1/users/:id", method: "DELETE" },
  { rel: "collection", path: "/v1/users", method: "GET" },
];

const COLLECTION_LINKS = [
  { rel: "self", path: "/v1/users", method: "GET" },
  { rel: "create", path: "/v1/users", method: "POST" },
  { rel: "collection", path: "/v1/users", method: "GET" },
];

@ApiTags("Users")
@Controller({ path: "users", version: "1" })
@UseInterceptors(ClassSerializerInterceptor, HateoasInterceptor)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: "Create a user" })
  @ApiCreatedResponse({
    description: "User created",
    type: HateoasResponse<User>,
  })
  @HateoasLinks(USER_LINKS)
  async create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: "List users (paginated)" })
  @ApiOkResponse({
    description: "User list",
    type: PaginatedHateoasResponse<User>,
  })
  @HateoasLinks(COLLECTION_LINKS)
  async findAll(@Query() query: QueryUserDto) {
    return this.usersService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get user by ID" })
  @ApiOkResponse({ description: "User found", type: HateoasResponse<User> })
  @HateoasLinks(USER_LINKS)
  async findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update user" })
  @ApiOkResponse({ description: "User updated", type: HateoasResponse<User> })
  @HateoasLinks(USER_LINKS)
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Soft-delete user" })
  @ApiNoContentResponse({ description: "User deleted" })
  async remove(@Param("id", ParseUUIDPipe) id: string) {
    await this.usersService.softDelete(id);
  }
}
