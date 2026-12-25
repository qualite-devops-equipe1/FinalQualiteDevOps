#!/bin/sh
# Service d'analyse reproductible : Gitleaks, npm audit, Trivy fs, Lizard, grep localhost,
# et export des mesures SonarQube si un token est fourni.
# Montages (voir compose.yaml) :
#   /repo  dépôt complet, avec son historique Git (lecture seule)
#   /code  backend mesuré : tag v0-baseline (v0) ou version finale (v1) (lecture seule)
#   /out   backend/docs/mesures/<MESURE>/
set -u

MESURE="${MESURE:-v0}"
OUT=/out
mkdir -p "$OUT/gitleaks" "$OUT/npm-audit" "$OUT/trivy" "$OUT/lizard" "$OUT/grep-localhost" "$OUT/sonarqube"

# Le dépôt monté appartient à un autre utilisateur que celui du conteneur
git config --global --add safe.directory '*'

echo "== Gitleaks : historique complet"
gitleaks git /repo --redact --no-banner --exit-code 0 \
  --report-format json --report-path "$OUT/gitleaks/gitleaks-$MESURE.json"

if [ "$MESURE" = "v0" ]; then
  echo "== Gitleaks : commit du tag v0-baseline (valeur du contrat)"
  gitleaks git /repo --log-opts="v0-baseline" --redact --no-banner --exit-code 0 \
    --report-format json --report-path "$OUT/gitleaks/gitleaks-v0-baseline.json"
fi

echo "== npm audit"
# npm audit renvoie une erreur s'il trouve des vulnérabilités : on garde le rapport quand même
(cd /code && npm audit --package-lock-only --json > "$OUT/npm-audit/npm-audit-$MESURE.json") || true

echo "== Trivy fs"
trivy fs --quiet --scanners vuln,secret,misconfig --severity HIGH,CRITICAL \
  --format json --output "$OUT/trivy/trivy-fs-$MESURE.json" /code

echo "== Lizard"
lizard -l typescript /code/src > "$OUT/lizard/lizard-$MESURE.txt" || true

echo "== grep localhost (URLs codées en dur)"
(cd /code && grep -rn "localhost" src/ > "$OUT/grep-localhost/grep-localhost-$MESURE.txt") || true

if [ -n "${SONAR_TOKEN:-}" ]; then
  echo "== Export SonarQube (le scan doit avoir été lancé avant)"
  METRICS="coverage,complexity,code_smells,duplicated_lines_density,functions,classes,sqale_debt_ratio,sqale_index,bugs,cognitive_complexity,duplicated_blocks,duplicated_files,ncloc,files,vulnerabilities"
  curl -fsS -H "Authorization: Bearer $SONAR_TOKEN" \
    "$SONAR_HOST_URL/api/measures/component?component=api-gestion-pfe&metricKeys=$METRICS" \
    > "$OUT/sonarqube/sonar-mesures-$MESURE.json" || echo "Export SonarQube impossible (serveur arrêté ou token invalide)"
else
  echo "== SonarQube ignoré : SONAR_TOKEN absent"
fi

echo "== Résumé"
GITLEAKS_V="$(gitleaks version)" TRIVY_V="$(trivy --version | head -n 1)" \
LIZARD_V="$(lizard --version)" NPM_V="$(npm --version)" \
  node /opt/analyse/resume.js "$OUT" "$MESURE"