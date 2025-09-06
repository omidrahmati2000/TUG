#!/usr/bin/env python3

import os
import sys
import subprocess
import time
from pathlib import Path

def setup_pgadmin():
    """Setup pgAdmin with default user from environment variables"""
    
    email = os.environ.get('PGADMIN_DEFAULT_EMAIL', 'admin@myfuel.com')
    password = os.environ.get('PGADMIN_DEFAULT_PASSWORD', 'pgadmin_secure_pass123')
    
    print(f"Setting up pgAdmin with user: {email}")
    
    # Wait for pgAdmin to be ready
    time.sleep(10)
    
    try:
        # Use pgAdmin's setup.py to create the initial user
        cmd = [
            'python3', '/pgadmin4/setup.py',
            '--load-servers', '/dev/null',  # No server config to load
            '--user', email,
            '--password', password
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        
        if result.returncode == 0:
            print(f"✅ Successfully created pgAdmin user: {email}")
        else:
            print(f"❌ Failed to setup pgAdmin user: {result.stderr}")
            print(f"Command output: {result.stdout}")
            
    except subprocess.TimeoutExpired:
        print("⏰ pgAdmin setup timed out")
    except Exception as e:
        print(f"❌ Error during pgAdmin setup: {e}")

if __name__ == '__main__':
    setup_pgadmin()