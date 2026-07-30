#!/bin/sh
# Writes the runtime API base URL into config.js at container start, so the same built image
# is portable across environments without a rebuild. See AI_CONTEXT.md §8.
set -e

cat <<EOF > /usr/share/nginx/html/config.js
window.__APP_CONFIG__ = {
  API_BASE_URL: "${API_BASE_URL:-http://localhost:3000/api/v1}"
};
EOF
