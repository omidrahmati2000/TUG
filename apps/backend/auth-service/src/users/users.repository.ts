import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions, UpdateResult, DeleteResult } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserStatus } from './users.interface';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({
      where: { email },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByOrganizationId(organizationId: string): Promise<User[]> {
    return this.repository.find({
      where: { organizationId },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByPetrolStationId(petrolStationId: string): Promise<User[]> {
    return this.repository.find({
      where: { petrolStationId },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findAll(options?: FindOneOptions<User>): Promise<User[]> {
    return this.repository.find({
      ...options,
      relations: ['roles', 'roles.permissions'],
    });
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.repository.create(userData);
    return this.repository.save(user);
  }

  async update(id: string, updateData: Partial<User>): Promise<UpdateResult> {
    return this.repository.update(id, updateData);
  }

  async save(user: User): Promise<User> {
    return this.repository.save(user);
  }

  async delete(id: string): Promise<DeleteResult> {
    return this.repository.delete(id);
  }

  async softDelete(id: string): Promise<UpdateResult> {
    return this.repository.softDelete(id);
  }

  async count(): Promise<number> {
    return this.repository.count();
  }

  async countByStatus(status: UserStatus): Promise<number> {
    return this.repository.count({ where: { status } });
  }

  async countByOrganization(organizationId: string): Promise<number> {
    return this.repository.count({ where: { organizationId } });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.repository.update(id, { lastLoginAt: new Date() });
  }

  async findActiveUsers(): Promise<User[]> {
    return this.repository.find({
      where: { status: UserStatus.ACTIVE },
      relations: ['roles', 'roles.permissions'],
    });
  }

  async findByRole(roleId: string): Promise<User[]> {
    return this.repository
      .createQueryBuilder('user')
      .innerJoin('user.roles', 'role')
      .where('role.id = :roleId', { roleId })
      .getMany();
  }
}