#!/bin/bash
set -e

echo "Starting pgAdmin initialization..."

# Wait for pgAdmin to start
sleep 10

# Initialize setup mode configuration
python3 /pgadmin4/setup.py --load-servers /pgadmin4/servers.json --user ${PGADMIN_DEFAULT_EMAIL}

echo "pgAdmin initialization completed."

# Start pgAdmin normally
exec /entrypoint.sh