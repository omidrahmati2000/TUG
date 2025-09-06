import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions, UpdateResult, DeleteResult } from 'typeorm';
import { Role } from '../entities/role.entity';

@Injectable()
export class RolesRepository {
  constructor(
    @InjectRepository(Role)
    private readonly repository: Repository<Role>,
  ) {}

  async findById(id: string): Promise<Role | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['permissions'],
    });
  }

  async findByName(name: string): Promise<Role | null> {
    return this.repository.findOne({
      where: { name },
      relations: ['permissions'],
    });
  }

  async findAll(options?: FindOneOptions<Role>): Promise<Role[]> {
    return this.repository.find({
      ...options,
      relations: ['permissions'],
    });
  }

  async create(roleData: Partial<Role>): Promise<Role> {
    const role = this.repository.create(roleData);
    return this.repository.save(role);
  }

  async update(id: string, updateData: Partial<Role>): Promise<UpdateResult> {
    return this.repository.update(id, updateData);
  }

  async save(role: Role): Promise<Role> {
    return this.repository.save(role);
  }

  async delete(id: string): Promise<DeleteResult> {
    return this.repository.delete(id);
  }

  async count(): Promise<number> {
    return this.repository.count();
  }

  async findByPermission(permissionId: string): Promise<Role[]> {
    return this.repository
      .createQueryBuilder('role')
      .innerJoin('role.permissions', 'permission')
      .where('permission.id = :permissionId', { permissionId })
      .getMany();
  }

  async findSystemRoles(): Promise<Role[]> {
    // TODO: Implement proper system role identification
    return this.repository.find({
      relations: ['permissions'],
    });
  }

  async findCustomRoles(): Promise<Role[]> {
    // TODO: Implement proper custom role identification
    return this.repository.find({
      relations: ['permissions'],
    });
  }
}