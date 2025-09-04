#!/bin/bash

# Create vibe-kanban directory on the host with proper permissions
# This runs on the host machine before the container is created
mkdir -p .local/share/vibe-kanban

# If running as root (which might happen in some Docker environments),
# try to set ownership to the current user
if [ "$EUID" -eq 0 ]; then
    # Try to get the actual user from environment or use 1000 as default
    USER_ID=${HOST_USER_ID:-1000}
    GROUP_ID=${HOST_GROUP_ID:-1000}
    chown -R $USER_ID:$GROUP_ID .local/share/vibe-kanban
fi