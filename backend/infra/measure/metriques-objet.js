// Métriques orientées objet : WMC, DIT, NOC et LCOM4 de chaque classe TypeScript.
// Lizard ne sait calculer ni LCOM ni DIT en TypeScript ; ce script complète la mesure.
// Analyse statique de l'arbre syntaxique (compilateur TypeScript du projet), sans exécuter le code.
//
// Usage, depuis backend/ après npm ci :
//   node infra/measure/metriques-objet.js <dossier src> [fichier CSV de sortie]
//
// Définitions (Chidamber et Kemerer, 1994 ; LCOM4 : Hitz et Montazeri, 1995) :
//   WMC    somme des complexités cyclomatiques des méthodes
//   DIT    profondeur d'héritage (0 : aucune classe parente ; une parente externe compte pour 1)
//   NOC    nombre de sous-classes directes
//   LCOM4  nombre de groupes de méthodes sans lien entre eux (attribut commun ou appel).
//          1 : classe cohésive ; 2 ou plus : la classe pourrait être découpée ; 0 : aucune méthode
const fs = require("node:fs")
const path = require("node:path")
const ts = require("typescript")

const [src, sortie] = process.argv.slice(2)
if (!src) {
  console.error("Usage : node metriques-objet.js <dossier src> [fichier CSV]")
  process.exit(1)
}

const K = ts.SyntaxKind
const DECISIONS = new Set([
  K.IfStatement, K.ConditionalExpression, K.ForStatement, K.ForInStatement, K.ForOfStatement,
  K.WhileStatement, K.DoStatement, K.CaseClause, K.CatchClause,
])
const OPERATEURS = new Set([K.AmpersandAmpersandToken, K.BarBarToken, K.QuestionQuestionToken])

function parcourir(noeud, visite) {
  visite(noeud)
  ts.forEachChild(noeud, (enfant) => parcourir(enfant, visite))
}

function complexite(noeud) {
  let total = 1
  parcourir(noeud, (n) => {
    if (DECISIONS.has(n.kind)) total++
    if (ts.isBinaryExpression(n) && OPERATEURS.has(n.operatorToken.kind)) total++
  })
  return total
}

// Une méthode est une méthode classique, un accesseur ou un attribut initialisé par une fonction.
function estMethode(membre) {
  return (
    ts.isMethodDeclaration(membre) ||
    ts.isGetAccessor(membre) ||
    ts.isSetAccessor(membre) ||
    (ts.isPropertyDeclaration(membre) &&
      membre.initializer !== undefined &&
      (ts.isArrowFunction(membre.initializer) || ts.isFunctionExpression(membre.initializer)))
  )
}

// Membres de la classe utilisés par une méthode : this.x ou NomDeLaClasse.x
function membresUtilises(methode, nomClasse) {
  const utilises = new Set()
  parcourir(methode, (n) => {
    if (!ts.isPropertyAccessExpression(n)) return
    const cible = n.expression
    if (cible.kind === K.ThisKeyword || (ts.isIdentifier(cible) && cible.text === nomClasse)) {
      utilises.add(n.name.text)
    }
  })
  return utilises
}

function lcom4(methodes, nomClasse) {
  const parent = new Map()
  const racine = (x) => {
    if (!parent.has(x)) parent.set(x, x)
    return parent.get(x) === x ? x : racine(parent.get(x))
  }
  for (const m of methodes) {
    const nom = m.name.getText()
    racine(nom)
    for (const u of membresUtilises(m, nomClasse)) parent.set(racine(nom), racine(u))
  }
  return new Set(methodes.map((m) => racine(m.name.getText()))).size
}

const classes = []
for (const f of fs.readdirSync(src, { recursive: true }).map(String).sort()) {
  if (!f.endsWith(".ts")) continue
  const texte = fs.readFileSync(path.join(src, f), "utf8")
  const arbre = ts.createSourceFile(f, texte, ts.ScriptTarget.Latest, true)
  parcourir(arbre, (n) => {
    if (!ts.isClassLike(n)) return
    const nom = n.name?.text ?? "(anonyme)"
    const heritage = n.heritageClauses?.find((h) => h.token === K.ExtendsKeyword)
    const constructeurs = n.members.filter(ts.isConstructorDeclaration)
    const methodes = n.members.filter(estMethode)
    classes.push({
      classe: nom,
      fichier: f.split(path.sep).join("/"),
      parente: heritage?.types[0].expression.getText() ?? null,
      methodes: methodes.length,
      wmc: [...constructeurs, ...methodes].reduce((s, m) => s + complexite(m), 0),
      lcom4: lcom4(methodes, nom),
    })
  })
}

const parNom = new Map(classes.map((c) => [c.classe, c]))
const dit = (c) => {
  if (!c.parente) return 0
  const parente = parNom.get(c.parente)
  return 1 + (parente ? dit(parente) : 0)
}

const lignes = classes.map((c) =>
  [c.classe, c.fichier, c.methodes, c.wmc, dit(c),
    classes.filter((x) => x.parente === c.classe).length, c.lcom4].join(","),
)
const csv = ["classe,fichier,methodes,WMC,DIT,NOC,LCOM4", ...lignes].join("\n") + "\n"
if (sortie) fs.writeFileSync(sortie, csv, "utf8")
console.log(csv)

const moyenne = (f) => (classes.reduce((s, c) => s + f(c), 0) / classes.length).toFixed(1)
console.log(`${classes.length} classes`)
console.log(`WMC   moyenne ${moyenne((c) => c.wmc)}, maximum ${Math.max(...classes.map((c) => c.wmc))}`)
console.log(`DIT   maximum ${Math.max(...classes.map(dit))}`)
console.log(`LCOM4 moyenne ${moyenne((c) => c.lcom4)}, classes à 2 ou plus : ${classes.filter((c) => c.lcom4 > 1).length}`)
