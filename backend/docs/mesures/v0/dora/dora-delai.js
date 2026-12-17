// Délai « premier commit de la branche -> fusion » pour chaque pull request fusionnée dans main.
// Usage : node dora-delai.js <dossier-du-depot-d-origine>
const { execFileSync } = require("node:child_process")
const repo = process.argv[2]
if (!repo) { console.error("Usage : node dora-delai.js <dossier-du-depot>"); process.exit(1) }
const git = (...a) => execFileSync("git", ["-c", "safe.directory=*", "-C", repo, ...a], { encoding: "utf8" }).trim()

const fusions = git("log", "main", "--first-parent", "--merges", "--reverse", "--format=%H|%P|%cI|%s")
  .split("\n").map((l) => l.split("|")).filter((f) => /^Merge pull request/.test(f.slice(3).join("|")))

const h = (n) => n.toFixed(1)
const lignes = []
const delais = []
for (const [hash, parents, cdate, ...s] of fusions) {
  const [p1, p2] = parents.split(" ")
  const dates = git("log", "--no-merges", "--format=%aI", `${p1}..${p2}`).split("\n").filter(Boolean).map((d) => new Date(d))
  if (!dates.length) continue
  const premier = new Date(Math.min(...dates))
  const heures = (new Date(cdate) - premier) / 36e5
  delais.push(heures)
  lignes.push(`| ${hash.slice(0, 7)} | ${s.join("|").replace("Merge pull request ", "").replace("from 2ING-PROJECT/", "")} | ${premier.toISOString().slice(0, 16)} | ${cdate.slice(0, 16)} | ${h(heures)} |`)
}
const tri = [...delais].sort((a, b) => a - b)
const m = Math.floor(tri.length / 2)
const mediane = tri.length % 2 ? tri[m] : (tri[m - 1] + tri[m]) / 2

console.log("# Délai par pull request (premier commit de la branche -> fusion dans main)\n")
console.log("| Fusion | Pull request | Premier commit (UTC) | Fusion | Délai (h) |\n|---|---|---|---|---|")
console.log(lignes.join("\n"))
console.log(`\nPull requests fusionnées dans main : ${delais.length}`)
console.log(`Délai médian (premier commit -> fusion) : ${h(mediane)} heures, soit ${h(mediane / 24)} jours`)
console.log(`Minimum : ${h(tri[0])} h ; maximum : ${h(tri[tri.length - 1])} h`)
