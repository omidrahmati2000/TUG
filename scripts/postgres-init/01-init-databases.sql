-- TUG MyFuel Database Initialization Script
-- This script creates separate schemas for each microservice

-- Create schemas for each service
CREATE SCHEMA IF NOT EXISTS auth_service;
CREATE SCHEMA IF NOT EXISTS card_service;
CREATE SCHEMA IF NOT EXISTS organization_service;
CREATE SCHEMA IF NOT EXISTS transaction_service;

-- Grant permissions to myfuel_user for all schemas
GRANT ALL PRIVILEGES ON SCHEMA auth_service TO myfuel_user;
GRANT ALL PRIVILEGES ON SCHEMA card_service TO myfuel_user;
GRANT ALL PRIVILEGES ON SCHEMA organization_service TO myfuel_user;
GRANT ALL PRIVILEGES ON SCHEMA transaction_service TO myfuel_user;

-- Grant permissions on all tables in each schema
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA auth_service TO myfuel_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA card_service TO myfuel_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA organization_service TO myfuel_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA transaction_service TO myfuel_user;

-- Grant permissions on all sequences in each schema
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA auth_service TO myfuel_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA card_service TO myfuel_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA organization_service TO myfuel_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA transaction_service TO myfuel_user;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA auth_service GRANT ALL ON TABLES TO myfuel_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA card_service GRANT ALL ON TABLES TO myfuel_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA organization_service GRANT ALL ON TABLES TO myfuel_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA transaction_service GRANT ALL ON TABLES TO myfuel_user;

ALTER DEFAULT PRIVILEGES IN SCHEMA auth_service GRANT ALL ON SEQUENCES TO myfuel_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA card_service GRANT ALL ON SEQUENCES TO myfuel_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA organization_service GRANT ALL ON SEQUENCES TO myfuel_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA transaction_service GRANT ALL ON SEQUENCES TO myfuel_user;

-- Create indexes for better performance
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Log completion
SELECT 'Database schemas initialized successfully!' as message;