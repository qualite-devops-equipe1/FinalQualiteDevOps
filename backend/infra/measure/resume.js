// Écrit <out>/resume-analyse.md à partir des rapports produits par analyse.sh.
// Usage (dans le conteneur) : node resume.js <dossier de sortie> <v0|v1>
const fs = require("node:fs")
const path = require("node:path")

const [out, mesure] = process.argv.slice(2)
const absent = "non mesuré (rapport absent)"

function lire(fichier) {
  try {
    return fs
      .readFileSync(path.join(out, fichier), "utf8")
      .replace(/^\uFEFF/, "")
  } catch {
    return null
  }
}
function lireJson(fichier) {
  const texte = lire(fichier)
  try {
    return texte === null ? null : JSON.parse(texte)
  } catch {
    return null
  }
}

const lignes = []
const ligne = (metrique, outil, valeur, seuil) =>
  lignes.push(`| ${metrique} | ${outil} | ${valeur} | ${seuil} |`)

// Sécurité
if (mesure === "v0") {
  const base = lireJson("gitleaks/gitleaks-v0-baseline.json")
  ligne(
    "Secrets au commit v0-baseline",
    "Gitleaks",
    Array.isArray(base) ? base.length : absent,
    "0",
  )
}
const histo = lireJson(`gitleaks/gitleaks-${mesure}.json`)
ligne(
  "Secrets sur tout l'historique",
  "Gitleaks",
  Array.isArray(histo) ? histo.length : absent,
  "0",
)

const audit = lireJson(`npm-audit/npm-audit-${mesure}.json`)
const v = audit?.metadata?.vulnerabilities
ligne(
  "Vulnérabilités hautes et critiques des dépendances",
  "npm audit",
  v
    ? `${v.high + v.critical} (${v.high} hautes, ${v.critical} critiques ; ${v.total} au total)`
    : absent,
  "0",
)

const trivy = lireJson(`trivy/trivy-fs-${mesure}.json`)
if (trivy) {
  let vulns = 0,
    secrets = 0
  for (const r of trivy.Results ?? []) {
    vulns += (r.Vulnerabilities ?? []).length
    secrets += (r.Secrets ?? []).length
  }
  ligne("Vulnérabilités HIGH et CRITICAL du dépôt", "Trivy fs", vulns, "0")
  ligne("Secrets HIGH et CRITICAL du dépôt", "Trivy fs", secrets, "0")
} else {
  ligne("Vulnérabilités HIGH et CRITICAL du dépôt", "Trivy fs", absent, "0")
}

// Flexibilité
const grep = lire(`grep-localhost/grep-localhost-${mesure}.txt`)
ligne(
  "Lignes contenant localhost dans src/",
  "grep",
  grep === null ? absent : grep.split("\n").filter(Boolean).length,
  "0",
)

// Maintenabilité et fiabilité
const sonar = lireJson(`sonarqube/sonar-mesures-${mesure}.json`)
const m = Object.fromEntries(
  (sonar?.component?.measures ?? []).map((x) => [x.metric, x.value]),
)
const val = (k, suffixe = "") =>
  k in m ? `${m[k]}${suffixe}` : "non exporté (SONAR_TOKEN absent)"
ligne(
  "Lignes dupliquées",
  "SonarQube",
  val("duplicated_lines_density", " %"),
  "≤ 3 %",
)
ligne(
  "Ratio de dette technique",
  "SonarQube",
  val("sqale_debt_ratio", " %"),
  "≤ 5 %",
)
ligne("Bugs", "SonarQube", val("bugs"), "0")
ligne(
  "Couverture de lignes",
  "SonarQube",
  val("coverage", " %"),
  "≥ 60 % (services)",
)

const texte = `# Résumé de l'analyse ${mesure}

Généré par \`docker compose run --rm analyse\` le ${new Date().toISOString()}.

Versions : Gitleaks ${process.env.GITLEAKS_V ?? "?"} · ${process.env.TRIVY_V ?? "Trivy ?"} · Lizard ${process.env.LIZARD_V ?? "?"} · npm ${process.env.NPM_V ?? "?"}

| Métrique | Outil | Valeur | Seuil du contrat |
|---|---|---|---|
${lignes.join("\n")}

Rapports détaillés : sous-dossiers de ce dossier. La complexité cognitive (S3776) se lit dans SonarQube.
`

fs.writeFileSync(path.join(out, "resume-analyse.md"), texte, "utf8")
console.log(texte)
