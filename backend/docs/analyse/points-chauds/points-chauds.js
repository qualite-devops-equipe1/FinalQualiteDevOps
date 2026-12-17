// Points chauds : croise les modifications Git (projet d'origine) et les problèmes SonarQube par fichier.
// Écrit dans backend/docs/analyse/points-chauds : modifications-par-fichier.csv, problemes-par-fichier.csv, croisement-points-chauds.csv
const { execFileSync } = require("node:child_process")
const fs = require("node:fs")
const path = require("node:path")

const orig = process.argv[2]
if (!orig) { console.error("Usage : node points-chauds.js <dossier-du-depot-d-origine>"); process.exit(1) }
const git = (...a) => execFileSync("git", ["-c", "safe.directory=*", "-C", orig, ...a], { encoding: "utf8", maxBuffer: 1e8 })

const out = path.join("backend", "docs", "analyse", "points-chauds")
const sonarFile = path.join("backend", "docs", "mesures", "v0", "sonarqube", "sonar-issues.json")
if (!fs.existsSync(sonarFile)) { console.error("Lancer depuis la racine du dépôt (fichier introuvable : " + sonarFile + ")"); process.exit(1) }
fs.mkdirSync(out, { recursive: true })

// 1. Modifications par fichier : nombre de commits de main qui touchent le fichier (src/ seulement)
const existants = new Set(git("ls-tree", "-r", "--name-only", "main", "--", "src").split("\n").filter(Boolean))
const modifs = {}
for (const f of git("log", "main", "--format=format:", "--name-only", "--", "src").split("\n").filter(Boolean)) {
  if (existants.has(f)) modifs[f] = (modifs[f] || 0) + 1
}

// 2. Problèmes SonarQube par fichier
const issues = JSON.parse(fs.readFileSync(sonarFile, "utf8").replace(/^\uFEFF/, "")).issues
const sonar = {}
const autres = {}
for (const i of issues) {
  const f = i.component.split(":").slice(1).join(":")
  sonar[f] = (sonar[f] || 0) + 1
  if (i.type === "VULNERABILITY" || i.rule.endsWith(":S3776") || i.type === "BUG") {
    const m = i.rule.endsWith(":S3776") ? "complexité " + (i.message.match(/from (\d+)/) || [])[1] : `${i.type === "BUG" ? "bug" : "vulnérabilité"} ${i.rule.split(":")[1]}`
    ;(autres[f] = autres[f] || []).push(m)
  }
}

const trie = (o) => Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
const csv = (rows) => rows.map((r) => r.join(",")).join("\n") + "\n"
fs.writeFileSync(path.join(out, "modifications-par-fichier.csv"), csv([["fichier", "modifications"], ...trie(modifs)]))
fs.writeFileSync(path.join(out, "problemes-par-fichier.csv"), csv([["fichier", "problemes_sonarqube"], ...trie(sonar)]))

// 3. Croisement : fichiers présents dans les deux listes (tri par modifications puis problèmes)
const croise = Object.keys(modifs).filter((f) => sonar[f]).map((f) => [f, modifs[f], sonar[f], (autres[f] || []).join(" + ")])
croise.sort((a, b) => b[1] - a[1] || b[2] - a[2])
fs.writeFileSync(path.join(out, "croisement-points-chauds.csv"), csv([["fichier", "modifications", "problemes_sonarqube", "autre_defaut_mesure"], ...croise]))

console.log("fichier".padEnd(46), "modif.", "Sonar", "autre défaut mesuré")
for (const r of croise) console.log(r[0].padEnd(46), String(r[1]).padStart(5), String(r[2]).padStart(6), " ", r[3])
console.log(`\n${Object.keys(modifs).length} fichiers modifiés dans main, ${Object.keys(sonar).length} fichiers avec problèmes SonarQube, ${croise.length} dans les deux listes.`)
