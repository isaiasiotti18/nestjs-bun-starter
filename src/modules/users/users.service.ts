import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EntityManager } from "@mikro-orm/postgresql";
import { InjectRepository } from "@mikro-orm/nestjs";
import { EntityRepository } from "@mikro-orm/core";
import { User } from "./entities/user.entity";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";
import { PaginationMeta } from "../../shared/dto/hateoas-response.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: EntityRepository<User>,
    private readonly em: EntityManager,
  ) {}

  async create(dto: CreateUserDto): Promise<User> {
    const [existingEmail, existingUsername] = await Promise.all([
      this.userRepo.findOne({ email: dto.email }),
      this.userRepo.findOne({ username: dto.username }),
    ]);

    if (existingEmail) throw new ConflictException("Email already in use");
    if (existingUsername) throw new ConflictException("Username already taken");

    const user = this.userRepo.create(dto);
    await this.em.persistAndFlush(user);
    return user;
  }

  async findAll(
    query: QueryUserDto,
  ): Promise<{ data: User[]; meta: PaginationMeta }> {
    const { page = 1, limit = 10, search } = query;
    const offset = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (search) {
      where.$or = [
        { name: { $ilike: `%${search}%` } },
        { username: { $ilike: `%${search}%` } },
        { email: { $ilike: `%${search}%` } },
      ];
    }

    const [data, total] = await this.userRepo.findAndCount(where, {
      limit,
      offset,
      orderBy: { createdAt: "DESC" },
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepo.findOne({ id, deletedAt: null });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    this.userRepo.assign(user, dto);
    await this.em.flush();
    return user;
  }

  async softDelete(id: string): Promise<void> {
    const user = await this.findOne(id);
    user.deletedAt = new Date();
    await this.em.flush();
  }
}
