import {
  Entity,
  PrimaryKey,
  Property,
  Unique,
  BeforeCreate,
  BeforeUpdate,
} from '@mikro-orm/core';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';

@Entity({ tableName: 'users' })
export class User {
  @PrimaryKey({ type: 'uuid' })
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string = uuidv4();

  @Property()
  @ApiProperty({ example: 'John Doe' })
  name!: string;

  @Property()
  @Unique()
  @ApiProperty({ example: 'john_doe' })
  username!: string;

  @Property()
  @Unique()
  @ApiProperty({ example: 'john@example.com' })
  email!: string;

  @Property({ hidden: true })
  @Exclude()
  password!: string;

  @Property({ onCreate: () => new Date() })
  @ApiProperty()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date(), nullable: true })
  @ApiPropertyOptional()
  updatedAt?: Date;

  @Property({ nullable: true, index: true })
  @ApiPropertyOptional()
  deletedAt?: Date;

  @BeforeCreate()
  async hashPasswordOnCreate() {
    if (this.password) {
      this.password = await bcrypt.hash(this.password, 12);
    }
  }

  @BeforeUpdate()
  async hashPasswordOnUpdate() {
    if (this.password && !this.password.startsWith('$2b$')) {
      this.password = await bcrypt.hash(this.password, 12);
    }
  }

  async comparePassword(plain: string): Promise<boolean> {
    return bcrypt.compare(plain, this.password);
  }
}
