import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1725493200000 implements MigrationInterface {
    name = 'InitialSchema1725493200000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create schema if not exists
        await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "auth_service"`);
        
        await queryRunner.query(`CREATE TABLE "auth_service"."permissions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" character varying, "resource" character varying NOT NULL, "action" character varying NOT NULL, "scope" character varying DEFAULT 'global', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_48ce552495d14eae9b187bb6716" UNIQUE ("name"), CONSTRAINT "PK_920331560282b8bd21bb02290df" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_permissions_resource_action" ON "auth_service"."permissions" ("resource", "action") `);
        
        await queryRunner.query(`CREATE TABLE "auth_service"."roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" character varying, "isSystemRole" boolean NOT NULL DEFAULT false, "organizationId" uuid, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_648e3f5447f725579d7d4ffdfb7" UNIQUE ("name"), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_roles_organization_id" ON "auth_service"."roles" ("organizationId") `);
        
        await queryRunner.query(`CREATE TYPE "auth_service"."users_status_enum" AS ENUM('active', 'inactive', 'pending', 'blocked')`);
        await queryRunner.query(`CREATE TYPE "auth_service"."users_usertype_enum" AS ENUM('super_admin', 'system_admin', 'organization_admin', 'station_operator', 'customer')`);
        await queryRunner.query(`CREATE TABLE "auth_service"."users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "password" character varying NOT NULL, "firstName" character varying, "lastName" character varying, "phoneNumber" character varying, "status" "auth_service"."users_status_enum" NOT NULL DEFAULT 'pending', "userType" "auth_service"."users_usertype_enum" NOT NULL DEFAULT 'customer', "organizationId" uuid, "petrolStationId" uuid, "lastLoginAt" TIMESTAMP, "isEmailVerified" boolean NOT NULL DEFAULT false, "emailVerificationToken" character varying, "resetPasswordToken" character varying, "resetPasswordExpires" TIMESTAMP, "refreshToken" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_users_email" ON "auth_service"."users" ("email") `);
        await queryRunner.query(`CREATE INDEX "IDX_users_organization_id" ON "auth_service"."users" ("organizationId") `);
        await queryRunner.query(`CREATE INDEX "IDX_users_petrol_station_id" ON "auth_service"."users" ("petrolStationId") `);
        await queryRunner.query(`CREATE INDEX "IDX_users_user_type" ON "auth_service"."users" ("userType") `);
        await queryRunner.query(`CREATE INDEX "IDX_users_status" ON "auth_service"."users" ("status") `);
        
        await queryRunner.query(`CREATE TYPE "auth_service"."petrol_stations_status_enum" AS ENUM('active', 'inactive', 'maintenance')`);
        await queryRunner.query(`CREATE TABLE "auth_service"."petrol_stations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "code" character varying NOT NULL, "address" character varying NOT NULL, "city" character varying NOT NULL, "state" character varying, "zipCode" character varying, "latitude" numeric(10,8), "longitude" numeric(11,8), "phoneNumber" character varying, "email" character varying, "organizationId" uuid NOT NULL, "status" "auth_service"."petrol_stations_status_enum" NOT NULL DEFAULT 'active', "apiKey" character varying NOT NULL, "webhookUrl" character varying, "isActive" boolean NOT NULL DEFAULT true, "operatingHours" jsonb, "fuelTypes" text array NOT NULL DEFAULT '{}', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_petrol_stations_code" UNIQUE ("code"), CONSTRAINT "UQ_petrol_stations_api_key" UNIQUE ("apiKey"), CONSTRAINT "PK_1234567890123456789012345678" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_petrol_stations_organization_id" ON "auth_service"."petrol_stations" ("organizationId") `);
        await queryRunner.query(`CREATE INDEX "IDX_petrol_stations_code" ON "auth_service"."petrol_stations" ("code") `);
        await queryRunner.query(`CREATE INDEX "IDX_petrol_stations_status" ON "auth_service"."petrol_stations" ("status") `);
        
        await queryRunner.query(`CREATE TABLE "auth_service"."role_permissions" ("rolesId" uuid NOT NULL, "permissionsId" uuid NOT NULL, CONSTRAINT "PK_0cd11f0b35c4d348c6ebb9b36b7" PRIMARY KEY ("rolesId", "permissionsId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_7d2dad9f14eddeb09c256fea71" ON "auth_service"."role_permissions" ("rolesId") `);
        await queryRunner.query(`CREATE INDEX "IDX_337aa8dba227a1fe6b73998307" ON "auth_service"."role_permissions" ("permissionsId") `);
        
        await queryRunner.query(`CREATE TABLE "auth_service"."user_roles" ("usersId" uuid NOT NULL, "rolesId" uuid NOT NULL, CONSTRAINT "PK_38ffcfb865fc628fa337d9afff5" PRIMARY KEY ("usersId", "rolesId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_99b019339f52c63ae615358738" ON "auth_service"."user_roles" ("usersId") `);
        await queryRunner.query(`CREATE INDEX "IDX_13380e7efec83468d73fc37938" ON "auth_service"."user_roles" ("rolesId") `);
        
        await queryRunner.query(`ALTER TABLE "auth_service"."role_permissions" ADD CONSTRAINT "FK_7d2dad9f14eddeb09c256fea719" FOREIGN KEY ("rolesId") REFERENCES "auth_service"."roles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "auth_service"."role_permissions" ADD CONSTRAINT "FK_337aa8dba227a1fe6b73998307b" FOREIGN KEY ("permissionsId") REFERENCES "auth_service"."permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "auth_service"."user_roles" ADD CONSTRAINT "FK_99b019339f52c63ae6153587380" FOREIGN KEY ("usersId") REFERENCES "auth_service"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "auth_service"."user_roles" ADD CONSTRAINT "FK_13380e7efec83468d73fc37938e" FOREIGN KEY ("rolesId") REFERENCES "auth_service"."roles"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        
        // Create UUID extension if not exists
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_13380e7efec83468d73fc37938e"`);
        await queryRunner.query(`ALTER TABLE "user_roles" DROP CONSTRAINT "FK_99b019339f52c63ae6153587380"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_337aa8dba227a1fe6b73998307b"`);
        await queryRunner.query(`ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_7d2dad9f14eddeb09c256fea719"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_13380e7efec83468d73fc37938"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_99b019339f52c63ae615358738"`);
        await queryRunner.query(`DROP TABLE "user_roles"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_337aa8dba227a1fe6b73998307"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7d2dad9f14eddeb09c256fea71"`);
        await queryRunner.query(`DROP TABLE "role_permissions"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_petrol_stations_status"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_petrol_stations_code"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_petrol_stations_organization_id"`);
        await queryRunner.query(`DROP TABLE "petrol_stations"`);
        await queryRunner.query(`DROP TYPE "public"."petrol_stations_status_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_users_status"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_users_user_type"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_users_petrol_station_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_users_organization_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_users_email"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_usertype_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_status_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_roles_organization_id"`);
        await queryRunner.query(`DROP TABLE "roles"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_permissions_resource_action"`);
        await queryRunner.query(`DROP TABLE "permissions"`);
    }
}