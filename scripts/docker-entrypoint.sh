#!/bin/bash
# Docker entrypoint script for Dwasm build environment

set -e

# Source Emscripten environment
if [ -f /opt/emsdk/emsdk_env.sh ]; then
    source /opt/emsdk/emsdk_env.sh
fi

# Execute the command passed to the container
exec "$@"
