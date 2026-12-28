#!/bin/sh
set -eu

# When started as root (the container default), make sure a bind-mounted
# ./data directory is writable by the unprivileged runtime user, then drop
# privileges. When already running as a non-root user, start as-is.
if [ "$(id -u)" = "0" ]; then
  mkdir -p "${DATA_DIR:-/app/data}"
  chown -R nextjs:nodejs "${DATA_DIR:-/app/data}" 2>/dev/null || true
  exec su-exec nextjs "$@"
fi

exec "$@"
