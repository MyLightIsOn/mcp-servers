#!/bin/bash

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Load environment variables from .env if it exists
if [ -f "$SCRIPT_DIR/.env" ]; then
    export $(grep -v '^#' "$SCRIPT_DIR/.env" | xargs)
fi

# Use the full path to node from NVM
exec /Users/lawrence/.nvm/versions/node/v25.2.1/bin/node "$SCRIPT_DIR/dist/index.js"
