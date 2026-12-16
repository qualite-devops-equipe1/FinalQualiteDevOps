from pathlib import Path

import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch


OUTPUT = Path(__file__).with_suffix(".png")

fig, ax = plt.subplots(figsize=(16, 10))
ax.set_xlim(0, 15)
ax.set_ylim(0, 10)
ax.axis("off")

ax.text(
    7.5,
    9.95,
    "Ishikawa — installation et configuration manuelles (v0)",
    ha="center",
    va="top",
    fontsize=18,
    fontweight="bold",
)

# The six 6M branches connect their evidence cards to the effect backbone.
ax.annotate(
    "",
    xy=(12.6, 5),
    xytext=(0.45, 5),
    arrowprops={"arrowstyle": "->", "linewidth": 2.2, "color": "#34495e"},
)

cards = [
    {
        "xy": (0.35, 7.3),
        "title": "MÉTHODE",
        "body": "7 localhost codés en dur / 5 fichiers [Flex.]\nCompose applicatif absent [Flex.]",
        "anchor": (2.9, 5.02),
    },
    {
        "xy": (4.15, 7.3),
        "title": "MACHINE",
        "body": "Pas de Compose applicatif ;\n`docker compose up` impossible [Flex.]\n`/health` absent [Fiabilité]",
        "anchor": (6.6, 5.02),
    },
    {
        "xy": (7.95, 7.3),
        "title": "MATIÈRE",
        "body": "Token difficile à trouver dans\nSwagger ; rapport à manipuler /\ntélécharger [Qualité d'utilisation]",
        "anchor": (10.4, 5.02),
    },
    {
        "xy": (0.35, 0.35),
        "title": "MAIN-D'ŒUVRE",
        "body": "3/5 n'achèvent qu'avec de l'aide ;\ntoken dans Swagger [Qualité d'utilisation]",
        "anchor": (3.1, 4.98),
    },
    {
        "xy": (4.15, 0.35),
        "title": "MILIEU",
        "body": "Aucun déploiement v0 [Fiabilité]\nDémarrage applicatif local sans\nCompose [Flexibilité]",
        "anchor": (6.8, 4.98),
    },
    {
        "xy": (7.95, 0.35),
        "title": "MESURE",
        "body": "0 test unitaire / intégration ;\nvérification manuelle [Maintenabilité]\nRéussite 40 %, SUS 75, n=5 [Qualité]",
        "anchor": (10.5, 4.98),
    },
]

card_width = 3.55
card_height = 2.25
for card in cards:
    x, y = card["xy"]
    is_upper = y > 5
    card_edge = y if is_upper else y + card_height
    ax.plot(
        [card["anchor"][0], x + card_width / 2],
        [card["anchor"][1], card_edge],
        color="#7f8c8d",
        linewidth=1.6,
        zorder=1,
    )
    ax.add_patch(
        FancyBboxPatch(
            (x, y),
            card_width,
            card_height,
            boxstyle="round,pad=0.08,rounding_size=0.08",
            linewidth=1.2,
            edgecolor="#7f8c8d",
            facecolor="#f8f9fa",
            zorder=2,
        )
    )
    ax.text(
        x + 0.14,
        y + card_height - 0.28,
        card["title"],
        ha="left",
        va="center",
        fontsize=11,
        fontweight="bold",
        color="#1f4e79",
        zorder=3,
    )
    ax.text(
        x + 0.14,
        y + card_height - 0.68,
        card["body"].replace("`", ""),
        ha="left",
        va="top",
        fontsize=9.2,
        linespacing=1.35,
        zorder=3,
    )

ax.add_patch(
    FancyBboxPatch(
        (0.5, 7.45),
        3.25,
        0.8,
        boxstyle="round,pad=0.04,rounding_size=0.1",
        fill=False,
        edgecolor="#c0392b",
        linewidth=2,
        zorder=3,
    )
)
ax.text(
    2.12,
    7.85,
    "Racine (hypothèse) :\npas de standard de configuration\net de livraison vérifiable",
    ha="center",
    va="center",
    fontsize=8.5,
    color="#922b21",
    fontweight="bold",
    linespacing=1.25,
    zorder=4,
)

effect = FancyBboxPatch(
    (12.55, 3.75),
    2.2,
    2.5,
    boxstyle="round,pad=0.12,rounding_size=0.08",
    linewidth=1.8,
    edgecolor="#34495e",
    facecolor="#eaf2f8",
    zorder=3,
)
ax.add_patch(effect)
ax.text(
    13.65,
    5,
    "EFFET\nInstallation et\nconfiguration manuelles\n\n7 localhost codés en dur\n(5 fichiers)\nCompose impossible\n40 % réussite ; SUS 75",
    ha="center",
    va="center",
    fontsize=10,
    fontweight="bold",
    linespacing=1.3,
    zorder=4,
)

ax.text(
    7.5,
    0.02,
    "Les causes de processus sont des hypothèses lorsqu'elles ne sont pas directement mesurées. "
    "Voir ishikawa-flexibilite.md pour les preuves et les liens vers Improve.",
    ha="center",
    va="bottom",
    fontsize=8.5,
    color="#555555",
)

fig.savefig(OUTPUT, dpi=180, bbox_inches="tight")
plt.close(fig)
