#!/bin/bash
# fix-permissions.sh - make concurrently executable and fix ownership if needed
set -e
echo "Running fix-permissions.sh..."
if [ -f node_modules/.bin/concurrently ]; then
  chmod +x node_modules/.bin/concurrently || true
  echo "chmod +x node_modules/.bin/concurrently applied."
else
  echo "node_modules/.bin/concurrently not found. Run 'npm install' first."
fi
if [ "$(stat -f %Su node_modules 2>/dev/null || echo '')" != "$(whoami)" ]; then
  echo "Fixing node_modules ownership..."
  sudo chown -R $(whoami) node_modules || true
fi
echo "Permissions fixed."
