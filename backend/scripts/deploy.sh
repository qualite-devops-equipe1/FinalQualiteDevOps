#!/usr/bin/env sh
# Source : https://man.openbsd.org/ssh_config.5 et https://docs.docker.com/reference/cli/docker/compose/up/ 
set -eu

missing=0
require() {
  var_name=$1
  eval "var_value=\${$var_name-}"
  if [ -z "$var_value" ]; then
    echo "Configuration requise manquante : $var_name" >&2
    missing=1
  fi
}

require STAGING_HOST
require STAGING_USER
require STAGING_PATH
require STAGING_ENV_FILE
require STAGING_SSH_KEY
require IMAGE_NAME
require IMAGE_TAG
require GHCR_USERNAME
require GHCR_TOKEN

if [ "$missing" -ne 0 ]; then
  echo "Déploiement interrompu : configurez les Secrets/Variables GitHub requis, puis réessayez." >&2
  exit 2
fi

if [ ! -f "$STAGING_ENV_FILE" ]; then
  echo "Fichier d'environnement staging manquant : $STAGING_ENV_FILE" >&2
  exit 2
fi

if [ ! -f "$STAGING_SSH_KEY" ]; then
  echo "Fichier de clé privée SSH manquant : $STAGING_SSH_KEY" >&2
  exit 2
fi

known_hosts_file="${SSH_KNOWN_HOSTS_FILE:-$HOME/.ssh/known_hosts}"
if [ ! -f "$known_hosts_file" ]; then
  echo "Fichier SSH known_hosts manquant : $known_hosts_file" >&2
  exit 2
fi

ssh_run() {
  ssh -i "$STAGING_SSH_KEY" \
    -o StrictHostKeyChecking=yes \
    -o UserKnownHostsFile="$known_hosts_file" \
    "$STAGING_USER@$STAGING_HOST" "$@"
}

scp_run() {
  scp -i "$STAGING_SSH_KEY" \
    -o StrictHostKeyChecking=yes \
    -o UserKnownHostsFile="$known_hosts_file" \
    "$1" "$STAGING_USER@$STAGING_HOST:$2"
}

remote_path=$STAGING_PATH
remote_env_file="$remote_path/.env"

ssh_run "mkdir -p '$remote_path'"
scp_run compose.yaml "$remote_path/compose.yaml"
scp_run "$STAGING_ENV_FILE" "$remote_env_file"

printf '%s' "$GHCR_TOKEN" | ssh_run "docker login ghcr.io --username '$GHCR_USERNAME' --password-stdin"
ssh_run "cd '$remote_path' && IMAGE_NAME='$IMAGE_NAME' IMAGE_TAG='$IMAGE_TAG' docker compose pull api && IMAGE_NAME='$IMAGE_NAME' IMAGE_TAG='$IMAGE_TAG' docker compose up -d --no-build --remove-orphans"

echo "Déploiement terminé pour $IMAGE_NAME:$IMAGE_TAG sur $STAGING_HOST"

echo "Test de santé /health..."
if ssh_run \
  "cd '${STAGING_PATH}' && for i in 1 2 3 4 5 6 7 8 9 10; do \
     docker compose exec -T api node -e \"fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))\" && exit 0; \
     sleep 3; \
   done; exit 1"; then
  echo "Smoke test réussi : /health répond 200."
else
  echo "Smoke test échoué : /health ne répond pas 200 après 10 essais." >&2
  ssh_run \
    "cd '${STAGING_PATH}' && docker compose logs --tail=50 api" || true
  exit 1
fi
