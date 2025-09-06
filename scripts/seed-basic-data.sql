-- Basic Permissions
INSERT INTO auth_service.permissions (id, name, description, resource, action) VALUES 
(uuid_generate_v4(), 'admin.organizations.create', 'Create organizations', 'organizations', 'create'),
(uuid_generate_v4(), 'admin.organizations.read', 'Read organizations', 'organizations', 'read'),
(uuid_generate_v4(), 'admin.organizations.update', 'Update organizations', 'organizations', 'update'),
(uuid_generate_v4(), 'admin.organizations.delete', 'Delete organizations', 'organizations', 'delete'),
(uuid_generate_v4(), 'admin.users.create', 'Create users', 'users', 'create'),
(uuid_generate_v4(), 'admin.users.read', 'Read users', 'users', 'read'),
(uuid_generate_v4(), 'admin.users.update', 'Update users', 'users', 'update'),
(uuid_generate_v4(), 'admin.users.delete', 'Delete users', 'users', 'delete'),
(uuid_generate_v4(), 'org.cards.create', 'Create cards', 'cards', 'create'),
(uuid_generate_v4(), 'org.cards.read', 'Read cards', 'cards', 'read'),
(uuid_generate_v4(), 'org.cards.update', 'Update cards', 'cards', 'update'),
(uuid_generate_v4(), 'org.transactions.read', 'Read transactions', 'transactions', 'read'),
(uuid_generate_v4(), 'station.transactions.create', 'Create fuel transactions', 'transactions', 'create')
ON CONFLICT (name) DO NOTHING;

-- Basic Roles
INSERT INTO auth_service.roles (id, name, description) VALUES 
(uuid_generate_v4(), 'SYSTEM_ADMIN', 'System administrator with full access to admin panel'),
(uuid_generate_v4(), 'ORGANIZATION_ADMIN', 'Organization administrator with access to organization features'),  
(uuid_generate_v4(), 'STATION_OPERATOR', 'Petrol station operator for transaction creation')
ON CONFLICT (name) DO NOTHING;

-- Sample Petrol Stations
INSERT INTO auth_service.petrol_stations (id, name, code, address, city, "apiKey", "organizationId") VALUES 
(uuid_generate_v4(), 'TUG Fuel Station Tehran Central', 'STATION_001', 'Tehran, Valiasr Ave, No. 123', 'Tehran', 'api_key_station_001', uuid_generate_v4()),
(uuid_generate_v4(), 'TUG Fuel Station Tehran North', 'STATION_002', 'Tehran, Jordan Ave, No. 456', 'Tehran', 'api_key_station_002', uuid_generate_v4()),  
(uuid_generate_v4(), 'TUG Fuel Station Isfahan', 'STATION_003', 'Isfahan, Chahar Bagh Ave, No. 789', 'Isfahan', 'api_key_station_003', uuid_generate_v4())
ON CONFLICT (code) DO NOTHING;

-- Admin User (Password is hashed version of "Admin@123")
INSERT INTO auth_service.users (id, email, password, "firstName", "lastName", status) VALUES 
(uuid_generate_v4(), 'admin@tug-fuel.com', '$2a$10$N9qo8uLOickgx2ZMRZoMy.HLUOJSd2s2q2k2q2k2q2k2q2k2q2k2q2k2', 'System', 'Administrator', 'active')
ON CONFLICT (email) DO NOTHING;