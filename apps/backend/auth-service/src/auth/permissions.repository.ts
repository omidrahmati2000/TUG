import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions, UpdateResult, DeleteResult } from 'typeorm';
import { Permission } from '../entities/permission.entity';

@Injectable()
export class PermissionsRepository {
  constructor(
    @InjectRepository(Permission)
    private readonly repository: Repository<Permission>,
  ) {}

  async findById(id: string): Promise<Permission | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByName(name: string): Promise<Permission | null> {
    return this.repository.findOne({ where: { name } });
  }

  async findByResource(resource: string): Promise<Permission[]> {
    return this.repository.find({ where: { resource } });
  }

  async findByAction(action: string): Promise<Permission[]> {
    return this.repository.find({ where: { action } });
  }

  async findByResourceAndAction(resource: string, action: string): Promise<Permission | null> {
    return this.repository.findOne({
      where: { resource, action },
    });
  }

  async findAll(options?: FindOneOptions<Permission>): Promise<Permission[]> {
    return this.repository.find(options);
  }

  async create(permissionData: Partial<Permission>): Promise<Permission> {
    const permission = this.repository.create(permissionData);
    return this.repository.save(permission);
  }

  async update(id: string, updateData: Partial<Permission>): Promise<UpdateResult> {
    return this.repository.update(id, updateData);
  }

  async save(permission: Permission): Promise<Permission> {
    return this.repository.save(permission);
  }

  async delete(id: string): Promise<DeleteResult> {
    return this.repository.delete(id);
  }

  async count(): Promise<number> {
    return this.repository.count();
  }

  async findSystemPermissions(): Promise<Permission[]> {
    // TODO: Implement proper system permission identification
    return this.repository.find();
  }

  async findCustomPermissions(): Promise<Permission[]> {
    // TODO: Implement proper custom permission identification  
    return this.repository.find();
  }

  async findByRoleId(roleId: string): Promise<Permission[]> {
    return this.repository
      .createQueryBuilder('permission')
      .innerJoin('permission.roles', 'role')
      .where('role.id = :roleId', { roleId })
      .getMany();
  }

  async findByUserId(userId: string): Promise<Permission[]> {
    return this.repository
      .createQueryBuilder('permission')
      .innerJoin('permission.roles', 'role')
      .innerJoin('role.users', 'user')
      .where('user.id = :userId', { userId })
      .getMany();
  }
}