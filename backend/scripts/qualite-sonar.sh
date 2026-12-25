#!/usr/bin/env bash
# Analyse SonarQube dans la CI et contrôle du contrat de qualité (maintenabilité).
#
# Même méthode que la mesure v0 (backend/infra/measure/) : mêmes images figées
# par empreinte sha256, même profil « Sonar way comprehensive », même clé de projet.
# Le serveur est jetable : il est créé, configuré, utilisé puis détruit avec le job.
# À lancer depuis backend/ : bash scripts/qualite-sonar.sh
#
# Seuils (surchargeables par variables d'environnement, voir ci.yml) :
#   SEUIL_DUPLICATION  duplication maximale, en %            (contrat : 3)
#   SEUIL_COUVERTURE   couverture de lignes minimale, en %   (contrat : 60, services)
#   SEUIL_COMPLEXITE   nombre maximal de fonctions de complexité cognitive > 15 (contrat : 0)
#   SEUIL_BUGS         nombre maximal de bugs                (contrat : 0)
#   SEUIL_DETTE        ratio de dette technique maximal, en % (contrat : 5, soit la note A)
#   SEUIL_VULNERABILITES  nombre maximal de vulnérabilités   (guide Control : 0)
#   SEUIL_HOTSPOTS_REVUS  part minimale de hotspots revus, en % (guide Control : 100)

set -euo pipefail

SEUIL_DUPLICATION="${SEUIL_DUPLICATION:-3}"
SEUIL_COUVERTURE="${SEUIL_COUVERTURE:-60}"
SEUIL_COMPLEXITE="${SEUIL_COMPLEXITE:-0}"
SEUIL_BUGS="${SEUIL_BUGS:-0}"
SEUIL_DETTE="${SEUIL_DETTE:-5}"
SEUIL_VULNERABILITES="${SEUIL_VULNERABILITES:-0}"
SEUIL_HOTSPOTS_REVUS="${SEUIL_HOTSPOTS_REVUS:-100}"

SONAR_URL="http://localhost:9000"
PROJECT_KEY="api-gestion-pfe"
PROFILE="Sonar way comprehensive"
GATE_NAME="Contrat qualite"
EXPORT_DIR="sonar-export"

# Les images sont lues dans le compose de la mesure : une seule source de vérité.
COMPOSE="infra/measure/compose.yaml"
SONAR_IMAGE="$(grep -oE 'sonarqube@sha256:[0-9a-f]{64}' "$COMPOSE" | head -n 1)"
SCANNER_IMAGE="$(grep -oE 'sonarsource/sonar-scanner-cli@sha256:[0-9a-f]{64}' "$COMPOSE" | head -n 1)"
[ -n "$SONAR_IMAGE" ] && [ -n "$SCANNER_IMAGE" ] || { echo "Images introuvables dans $COMPOSE"; exit 1; }

# La couverture du contrat ne concerne que les services : on exclut le reste du calcul.
COVERAGE_EXCLUSIONS="src/controllers/**,src/routers/**,src/models/**,src/middlewares/**,src/schemas/**,src/swagger/**,src/config/**,src/types/**,src/util/**,src/app.ts,src/server.ts"

mkdir -p "$EXPORT_DIR"

# Le serveur jetable est supprimé quoi qu'il arrive (succès, échec ou interruption).
trap 'docker rm -f sonarqube > /dev/null 2>&1 || true' EXIT

echo "== 1. Démarrage de SonarQube ($SONAR_IMAGE)"
# SonarQube embarque Elasticsearch, qui exige cette valeur système.
sudo sysctl -w vm.max_map_count=524288 > /dev/null
docker run -d --name sonarqube -p 9000:9000 \
  -e SONAR_ES_BOOTSTRAP_CHECKS_DISABLE=true "$SONAR_IMAGE" > /dev/null

status=""
for _ in $(seq 1 60); do
  status="$(curl -s "$SONAR_URL/api/system/status" | jq -r '.status' 2> /dev/null || true)"
  [ "$status" = "UP" ] && break
  sleep 10
done
if [ "$status" != "UP" ]; then
  echo "SonarQube n'a pas démarré (dernier état : '${status}')"
  docker logs sonarqube | tail -n 50
  exit 1
fi

echo "== 2. Configuration (mot de passe, projet, profil, Quality Gate)"
# Mot de passe aléatoire ; le préfixe et le suffixe garantissent la politique de mot de passe
# de SonarQube (longueur, majuscule, minuscule, chiffre, caractère spécial).
ADMIN_PASSWORD="Ci-$(openssl rand -hex 12)-Aa1!"
echo "::add-mask::$ADMIN_PASSWORD"

# Appel d'API qui affiche le code HTTP et le message en cas d'erreur
# (avec « curl -f », l'erreur était cachée et le job échouait sans explication).
call() {
  local credentials="$1"
  shift
  local reponse code
  reponse="$(mktemp)"
  code="$(curl -sS -o "$reponse" -w '%{http_code}' -u "$credentials" "$@")" || { rm -f "$reponse"; return 1; }
  if [ "$code" -ge 400 ]; then
    echo "Erreur HTTP $code de SonarQube :" >&2
    cat "$reponse" >&2
    echo >&2
    rm -f "$reponse"
    return 1
  fi
  cat "$reponse"
  rm -f "$reponse"
}
api() { call "admin:$ADMIN_PASSWORD" "$@"; }

# Identifiants initiaux d'un SonarQube neuf : valeur publique de la documentation SonarQube,
# valable seulement pour ce serveur jetable. Ils doivent être changés avant tout autre appel.
INITIAL_LOGIN="admin"
INITIAL_PASSWORD="admin"
echo "-- changement du mot de passe initial"
call "$INITIAL_LOGIN:$INITIAL_PASSWORD" -X POST "$SONAR_URL/api/users/change_password" \
  -d "login=$INITIAL_LOGIN" --data-urlencode "previousPassword=$INITIAL_PASSWORD" \
  --data-urlencode "password=$ADMIN_PASSWORD" > /dev/null

echo "-- création du jeton d'analyse"
SONAR_TOKEN="$(api -X POST "$SONAR_URL/api/user_tokens/generate" \
  -d "name=ci" -d "type=GLOBAL_ANALYSIS_TOKEN" | jq -r '.token')"
echo "::add-mask::$SONAR_TOKEN"

echo "-- création du projet"
api -X POST "$SONAR_URL/api/projects/create" -d "name=$PROJECT_KEY" -d "project=$PROJECT_KEY" > /dev/null

echo "-- profil de règles"
# Le profil par défaut ne vérifie pas la complexité cognitive (règle S3776) : on active le profil complet.
profiles="$(api "$SONAR_URL/api/qualityprofiles/search?language=ts" | jq -r '.profiles[].name')"
if ! grep -qx "$PROFILE" <<< "$profiles"; then
  echo "Profil « $PROFILE » introuvable. Profils disponibles :"
  printf '%s\n' "$profiles"
  exit 1
fi
api -X POST "$SONAR_URL/api/qualityprofiles/add_project" \
  -d "language=ts" --data-urlencode "qualityProfile=$PROFILE" -d "project=$PROJECT_KEY" > /dev/null

echo "-- Quality Gate"
# Quality Gate du contrat (section 3, niveau 1) : bloque si la duplication, les bugs ou la dette
# sont trop élevés, ou si la couverture est trop basse. S'y ajoutent les vulnérabilités et les
# hotspots (guide Control). La complexité cognitive est contrôlée plus bas.
api -X POST "$SONAR_URL/api/qualitygates/create" --data-urlencode "name=$GATE_NAME" > /dev/null
condition() {
  api -X POST "$SONAR_URL/api/qualitygates/create_condition" \
    --data-urlencode "gateName=$GATE_NAME" -d "metric=$1" -d "op=$2" -d "error=$3" > /dev/null
}
condition duplicated_lines_density GT "$SEUIL_DUPLICATION"
condition line_coverage LT "$SEUIL_COUVERTURE"
condition bugs GT "$SEUIL_BUGS"
condition sqale_debt_ratio GT "$SEUIL_DETTE"
condition vulnerabilities GT "$SEUIL_VULNERABILITES"
condition security_hotspots_reviewed LT "$SEUIL_HOTSPOTS_REVUS"
api -X POST "$SONAR_URL/api/qualitygates/select" \
  --data-urlencode "gateName=$GATE_NAME" -d "projectKey=$PROJECT_KEY" > /dev/null

echo "== 3. Analyse du code (src/) avec le rapport de couverture Jest"
scan_rc=0
docker run --rm --network host \
  -e SONAR_HOST_URL="$SONAR_URL" -e SONAR_TOKEN="$SONAR_TOKEN" \
  -v "$PWD:/usr/src" "$SCANNER_IMAGE" \
  -Dsonar.projectKey="$PROJECT_KEY" \
  -Dsonar.sources=src \
  -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info \
  -Dsonar.coverage.exclusions="$COVERAGE_EXCLUSIONS" \
  -Dsonar.qualitygate.wait=true -Dsonar.qualitygate.timeout=300 || scan_rc=$?

echo "== 4. Export des mesures (mêmes indicateurs qu'en v0)"
METRICS="ncloc,files,functions,classes,complexity,cognitive_complexity,duplicated_lines_density,duplicated_blocks,duplicated_files,coverage,line_coverage,code_smells,bugs,vulnerabilities,security_hotspots,security_hotspots_reviewed,sqale_index,sqale_debt_ratio,sqale_rating"
api "$SONAR_URL/api/measures/component?component=$PROJECT_KEY&metricKeys=$METRICS" \
  > "$EXPORT_DIR/sonar-mesures.json"
api "$SONAR_URL/api/issues/search?componentKeys=$PROJECT_KEY&resolved=false&ps=500" \
  > "$EXPORT_DIR/sonar-issues.json"
api "$SONAR_URL/api/hotspots/search?project=$PROJECT_KEY&ps=500" \
  > "$EXPORT_DIR/sonar-hotspots.json"
api "$SONAR_URL/api/qualitygates/project_status?projectKey=$PROJECT_KEY" \
  > "$EXPORT_DIR/sonar-quality-gate.json"

echo "== 5. Fonctions de complexité cognitive > 15 (règle S3776)"
api "$SONAR_URL/api/issues/search?componentKeys=$PROJECT_KEY&rules=typescript:S3776&resolved=false&ps=500" \
  > "$EXPORT_DIR/sonar-s3776.json"
complexes="$(jq -r '.paging.total' "$EXPORT_DIR/sonar-s3776.json")"
jq -r '.issues[] | "  - \(.component):\(.line) \(.message)"' "$EXPORT_DIR/sonar-s3776.json"

duplication="$(jq -r '.component.measures[] | select(.metric=="duplicated_lines_density") | .value' "$EXPORT_DIR/sonar-mesures.json")"
couverture="$(jq -r '.component.measures[] | select(.metric=="line_coverage") | .value' "$EXPORT_DIR/sonar-mesures.json")"
bugs="$(jq -r '.component.measures[] | select(.metric=="bugs") | .value' "$EXPORT_DIR/sonar-mesures.json")"
dette="$(jq -r '.component.measures[] | select(.metric=="sqale_debt_ratio") | .value' "$EXPORT_DIR/sonar-mesures.json")"
vulnerabilites="$(jq -r '.component.measures[] | select(.metric=="vulnerabilities") | .value' "$EXPORT_DIR/sonar-mesures.json")"
hotspots_revus="$(jq -r '.component.measures[] | select(.metric=="security_hotspots_reviewed") | .value' "$EXPORT_DIR/sonar-mesures.json")"
# Sans aucun hotspot, SonarQube ne calcule pas ce pourcentage : il n'y a rien à revoir.
[ -n "$hotspots_revus" ] || hotspots_revus=100

# Mesure absente (pas de rapport de couverture, par exemple) : on la compte comme 0.
: "${duplication:=0}" "${couverture:=0}" "${bugs:=0}" "${dette:=0}" "${vulnerabilites:=0}"

verdict() { [ "$1" = "ok" ] && echo "OK" || echo "KO"; }
dup_ok=ok;   awk "BEGIN{exit !($duplication <= $SEUIL_DUPLICATION)}" || dup_ok=ko
cov_ok=ok;   awk "BEGIN{exit !($couverture >= $SEUIL_COUVERTURE)}"  || cov_ok=ko
cpx_ok=ok;   [ "$complexes" -le "$SEUIL_COMPLEXITE" ] || cpx_ok=ko
bug_ok=ok;   [ "$bugs" -le "$SEUIL_BUGS" ] || bug_ok=ko
det_ok=ok;   awk "BEGIN{exit !($dette <= $SEUIL_DETTE)}" || det_ok=ko
vul_ok=ok;   [ "$vulnerabilites" -le "$SEUIL_VULNERABILITES" ] || vul_ok=ko
hot_ok=ok;   awk "BEGIN{exit !($hotspots_revus >= $SEUIL_HOTSPOTS_REVUS)}" || hot_ok=ko

resume="| Indicateur | Valeur | Seuil | |
|---|---|---|---|
| Duplication | ${duplication} % | ≤ ${SEUIL_DUPLICATION} % | $(verdict $dup_ok) |
| Couverture de lignes (services) | ${couverture} % | ≥ ${SEUIL_COUVERTURE} % | $(verdict $cov_ok) |
| Fonctions de complexité cognitive > 15 | ${complexes} | ≤ ${SEUIL_COMPLEXITE} | $(verdict $cpx_ok) |
| Bugs | ${bugs} | ≤ ${SEUIL_BUGS} | $(verdict $bug_ok) |
| Ratio de dette technique | ${dette} % | ≤ ${SEUIL_DETTE} % | $(verdict $det_ok) |
| Vulnérabilités | ${vulnerabilites} | ≤ ${SEUIL_VULNERABILITES} | $(verdict $vul_ok) |
| Hotspots de sécurité revus | ${hotspots_revus} % | ≥ ${SEUIL_HOTSPOTS_REVUS} % | $(verdict $hot_ok) |"
echo "$resume"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  { echo "### Contrat de qualité (SonarQube)"; echo; echo "$resume"; } >> "$GITHUB_STEP_SUMMARY"
fi

if [ "$scan_rc" -ne 0 ] || [ "$dup_ok" = ko ] || [ "$cov_ok" = ko ] || [ "$cpx_ok" = ko ] \
  || [ "$bug_ok" = ko ] || [ "$det_ok" = ko ] \
  || [ "$vul_ok" = ko ] || [ "$hot_ok" = ko ]; then
  echo "Contrat de qualité non respecté."
  exit 1
fi
echo "Contrat de qualité respecté."
