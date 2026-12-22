#!/usr/bin/env sh
set -eu

: "${STAGING_HOST:?STAGING_HOST is required}"
: "${STAGING_USER:?STAGING_USER is required}"
: "${STAGING_PATH:?STAGING_PATH is required}"
: "${STAGING_ENV_FILE:?STAGING_ENV_FILE is required}"
: "${STAGING_SSH_KEY:?STAGING_SSH_KEY is required}"
: "${IMAGE_NAME:?IMAGE_NAME is required}"
: "${IMAGE_TAG:?IMAGE_TAG is required}"
: "${GHCR_USERNAME:?GHCR_USERNAME is required}"
: "${GHCR_TOKEN:?GHCR_TOKEN is required}"

SSH="ssh -i ${STAGING_SSH_KEY} -o StrictHostKeyChecking=yes"
SCP="scp -i ${STAGING_SSH_KEY} -o StrictHostKeyChecking=yes"

$SSH "${STAGING_USER}@${STAGING_HOST}" "mkdir -p '${STAGING_PATH}'"
$SCP compose.yaml "${STAGING_USER}@${STAGING_HOST}:${STAGING_PATH}/compose.yaml"
$SCP Dockerfile "${STAGING_USER}@${STAGING_HOST}:${STAGING_PATH}/Dockerfile"
$SCP "$STAGING_ENV_FILE" "${STAGING_USER}@${STAGING_HOST}:${STAGING_PATH}/.env"

printf '%s' "$GHCR_TOKEN" | $SSH "${STAGING_USER}@${STAGING_HOST}" \
  "docker login ghcr.io --username '${GHCR_USERNAME}' --password-stdin"
$SSH "${STAGING_USER}@${STAGING_HOST}" \
  "cd '${STAGING_PATH}' && IMAGE_NAME='${IMAGE_NAME}' IMAGE_TAG='${IMAGE_TAG}' docker compose pull api && IMAGE_NAME='${IMAGE_NAME}' IMAGE_TAG='${IMAGE_TAG}' docker compose up -d --remove-orphans"