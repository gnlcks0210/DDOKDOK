#!/bin/bash
# setup.sh - Install dependencies and fix permissions automatically
set -e

echo ">>> Installing dependencies..."
npm install

echo ">>> Fixing permissions..."
./fix-permissions.sh

echo ">>> Setup complete. You can now run:"
echo "    npm run dev"
