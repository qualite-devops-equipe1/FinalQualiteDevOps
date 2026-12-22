from pathlib import Path

import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch


OUTPUT = Path(__file__).with_suffix(".png")

fig, ax = plt.subplots(figsize=(16, 9))
ax.set_xlim(0, 16)
ax.set_ylim(0, 10)
ax.axis("off")

ax.text(
    8,
    9.85,
    "Ishikawa — installation et configuration manuelles (v0)",
    ha="center",
    va="top",
    fontsize=18,
    fontweight="bold",
)

ax.annotate(
    "",
    xy=(13.35, 5),
    xytext=(0.45, 5),
    arrowprops={"arrowstyle": "->", "linewidth": 2.2, "color": "#34495e"},
)

cards = [
    {
        "xy": (0.45, 7.2),
        "title": "MÉTHODE — CAUSE RACINE",
        "body": "7 localhost / 5 fichiers\nConfiguration non externalisée\nCause de processus retenue (hyp.)",
        "anchor": (2.5, 5.02),
        "root_cause": True,
    },
    {
        "xy": (4.65, 7.2),
        "title": "MACHINE",
        "body": "0 déploiement v0\n/health absent ; smoke test : 401\nPas de contrôle de readiness (hyp.)",
        "anchor": (6.7, 5.02),
    },
    {
        "xy": (8.85, 7.2),
        "title": "MATIÈRE",
        "body": "Token difficile à placer dans Swagger\nRapport à télécharger / partie document\nParcours à clarifier (hyp.)",
        "anchor": (10.95, 5.02),
    },
    {
        "xy": (0.45, 0.55),
        "title": "MAIN-D'ŒUVRE",
        "body": "3/5 réponses partielles avec aide\nToken Swagger signalé par un répondant\nRetours à rejouer en v1",
        "anchor": (2.5, 4.98),
    },
    {
        "xy": (4.65, 0.55),
        "title": "MILIEU",
        "body": "Aucun environnement de déploiement\nPas de démarrage applicatif par Compose\nStaging à créer (Improve)",
        "anchor": (6.7, 4.98),
    },
    {
        "xy": (8.85, 0.55),
        "title": "MESURE",
        "body": "0 test unitaire / intégration\nRéussite complète : 40 % ; SUS : 75\nAbsence de tests citée par 5/5",
        "anchor": (10.95, 4.98),
    },
]

card_width = 3.75
card_height = 2.15
for card in cards:
    x, y = card["xy"]
    is_upper = y > 5
    edge_y = y if is_upper else y + card_height
    edge_color = "#b03a2e" if card.get("root_cause") else "#7f8c8d"
    face_color = "#fff2e6" if card.get("root_cause") else "#f8f9fa"
    ax.plot(
        [card["anchor"][0], x + card_width / 2],
        [card["anchor"][1], edge_y],
        color=edge_color,
        linewidth=2.4 if card.get("root_cause") else 1.6,
        zorder=1,
    )
    ax.add_patch(
        FancyBboxPatch(
            (x, y),
            card_width,
            card_height,
            boxstyle="round,pad=0.08,rounding_size=0.08",
            linewidth=2.4 if card.get("root_cause") else 1.2,
            edgecolor=edge_color,
            facecolor=face_color,
            zorder=2,
        )
    )
    ax.text(
        x + 0.16,
        y + card_height - 0.3,
        card["title"],
        ha="left",
        va="center",
        fontsize=11,
        fontweight="bold",
        color="#9c2c24" if card.get("root_cause") else "#1f4e79",
        zorder=3,
    )
    ax.text(
        x + 0.16,
        y + card_height - 0.7,
        card["body"],
        ha="left",
        va="top",
        fontsize=9,
        linespacing=1.4,
        zorder=3,
    )

effect = FancyBboxPatch(
    (13.35, 3.8),
    2.35,
    2.4,
    boxstyle="round,pad=0.1,rounding_size=0.08",
    linewidth=1.8,
    edgecolor="#34495e",
    facecolor="#eaf2f8",
    zorder=3,
)
ax.add_patch(effect)
ax.text(
    14.525,
    5,
    "EFFET\nInstallation et\nconfiguration manuelles\n\n7 localhost codés en dur\n(5 fichiers)\nCompose impossible\n40 % réussite ; SUS 75",
    ha="center",
    va="center",
    fontsize=9.5,
    fontweight="bold",
    linespacing=1.3,
    zorder=4,
)

ax.text(
    8,
    0.1,
    "Les causes de processus sont des hypothèses lorsqu'elles ne sont pas directement mesurées. "
    "Réponses questionnaire : n=5.",
    ha="center",
    va="bottom",
    fontsize=8.5,
    color="#555555",
)

fig.savefig(OUTPUT, dpi=180, bbox_inches="tight")
plt.close(fig)
