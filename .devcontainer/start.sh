#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if [[ ! -e .env ]]; then
    postgres_password=$(openssl rand -hex 24)
    notifications_password=$(openssl rand -hex 24)
    jwt_secret=$(openssl rand -hex 32)
    (umask 077; set -o noclobber; printf '%s\n' \
        "POSTGRES_PASSWORD=$postgres_password" \
        "NOTIFICATIONS_DB_PASSWORD=$notifications_password" \
        "JWT_SECRET=$jwt_secret" > .env)
fi

if [[ ${CODESPACES:-} == true ]]; then
    export APP_BASE_URL="https://${CODESPACE_NAME}-3000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"
    export CORS_ORIGINS="$APP_BASE_URL,http://localhost:3000,http://127.0.0.1:3000"
    export SESSION_SECURE_COOKIE=true
fi

docker compose up --build --wait
