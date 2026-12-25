// DÉMONSTRATION (phase Control, 5.1) : ce fichier dégrade volontairement la qualité pour
// prouver que la Quality Gate bloque la fusion. La PR est fermée sans être fusionnée.
// Défaut 1 : fonctions de complexité cognitive > 15 (règle S3776).
// Défaut 2 : la même fonction copiée-collée, ce qui fait passer la duplication au-dessus de 3 %.

interface TacheDemo {
  statut: string
  priorite: string
  jours: number
  assigne: boolean
}

export function scoreEtudiant(taches: TacheDemo[]): number {
  let score = 0
  for (const tache of taches) {
    if (tache.statut === "done") {
      if (tache.priorite === "high") {
        if (tache.jours < 3) {
          score += 10
        } else if (tache.jours < 7) {
          score += 6
        } else {
          score += 3
        }
      } else if (tache.priorite === "medium") {
        if (tache.jours < 3) {
          score += 5
        } else {
          score += 2
        }
      } else {
        score += 1
      }
    } else if (tache.statut === "in_progress") {
      if (tache.assigne) {
        if (tache.jours > 14) {
          score -= 4
        } else {
          score += 1
        }
      } else {
        score -= 2
      }
    } else if (tache.jours > 30) {
      if (tache.priorite === "high") {
        score -= 8
      } else {
        score -= 3
      }
    }
  }
  return score
}

export function scoreEncadrant(taches: TacheDemo[]): number {
  let score = 0
  for (const tache of taches) {
    if (tache.statut === "done") {
      if (tache.priorite === "high") {
        if (tache.jours < 3) {
          score += 10
        } else if (tache.jours < 7) {
          score += 6
        } else {
          score += 3
        }
      } else if (tache.priorite === "medium") {
        if (tache.jours < 3) {
          score += 5
        } else {
          score += 2
        }
      } else {
        score += 1
      }
    } else if (tache.statut === "in_progress") {
      if (tache.assigne) {
        if (tache.jours > 14) {
          score -= 4
        } else {
          score += 1
        }
      } else {
        score -= 2
      }
    } else if (tache.jours > 30) {
      if (tache.priorite === "high") {
        score -= 8
      } else {
        score -= 3
      }
    }
  }
  return score
}
