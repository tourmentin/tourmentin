# SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
# SPDX-License-Identifier: AGPL-3.0-or-later
# Lot V2 (spec 14.98, décision de Ph du 19/12/2026) : variante « officiel » de l'icône, un bouclier vert à coche
# blanche posé sur la grande voile du logo. Outil de développement seulement (Pillow sur le poste), jamais livré :
# il lit src/icones/icone-N.png et écrit src/icones/icone-officiel-N.png, plus un aperçu avant/après si demandé.
# Usage : python scripts/generer-icones-officiel.py [chemin-apercu.png]
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ICI = Path(__file__).resolve().parent.parent / 'src' / 'icones'
VERT = (46, 125, 50, 255)  # #2E7D32, le vert de la popup « Site officiel vérifié »
BLANC = (255, 255, 255, 255)
SUR = 8  # suréchantillonnage : dessiné en 8x puis réduit, pour lisser les bords

# Centre et largeur du bouclier, en pixels de chaque taille. La grande voile occupe, en 128, x 62-94 et y 36-88 :
# le bouclier est centré sur elle. Aux petites tailles il est relativement plus grand pour rester lisible.
PLACEMENT = {128: (78, 66, 34), 48: (29.5, 25, 15), 32: (19.8, 16.8, 11), 16: (10, 8.4, 7.0)}


def bouclier(taille: int) -> Image.Image:
    cx, cy, w = PLACEMENT[taille]
    s = taille * SUR
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    W, H = w * SUR, w * 1.18 * SUR
    x0, y0 = cx * SUR - W / 2, cy * SUR - H / 2

    def forme(marge: float) -> list[tuple[float, float]]:
        # haut légèrement creusé au milieu, flancs droits, pointe arrondie en bas (courbe approchée par segments)
        m = marge
        pts = [(x0 + m, y0 + H * 0.12 + m), (x0 + W * 0.5, y0 + m * 0.8), (x0 + W - m, y0 + H * 0.12 + m), (x0 + W - m, y0 + H * 0.48)]
        n = 24
        for i in range(1, n + 1):
            t = i / n
            # Bézier quadratique du flanc droit (x0+W-m, y0+0.48H) vers la pointe (x0+W/2, y0+H-m), point de contrôle bas-droit
            p0, p1, p2 = (x0 + W - m, y0 + H * 0.48), (x0 + W - m, y0 + H * 0.82), (x0 + W * 0.5, y0 + H - m)
            pts.append(((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]))
        for i in range(1, n + 1):
            t = i / n
            p0, p1, p2 = (x0 + W * 0.5, y0 + H - m), (x0 + m, y0 + H * 0.82), (x0 + m, y0 + H * 0.48)
            pts.append(((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]))
        return pts

    bord = max(1.0, w * 0.09) * SUR  # liseré blanc qui détache le bouclier du fond sombre et de la voile
    d.polygon(forme(0), fill=BLANC)
    d.polygon(forme(bord), fill=VERT)
    if taille < 32:
        # en 16 px, une coche n'est plus lisible (tache grise) : bouclier vert plein, seul le liseré blanc le détache
        return im.resize((taille, taille), Image.LANCZOS)
    # coche blanche
    ep = max(1.2, w * 0.14) * SUR
    coche = [(x0 + W * 0.28, y0 + H * 0.50), (x0 + W * 0.44, y0 + H * 0.66), (x0 + W * 0.73, y0 + H * 0.34)]
    d.line(coche, fill=BLANC, width=int(ep), joint='curve')
    for x, y in (coche[0], coche[2]):
        d.ellipse((x - ep / 2, y - ep / 2, x + ep / 2, y + ep / 2), fill=BLANC)
    return im.resize((taille, taille), Image.LANCZOS)


def main() -> None:
    sorties = {}
    for taille in PLACEMENT:
        base = Image.open(ICI / f'icone-{taille}.png').convert('RGBA')
        out = Image.alpha_composite(base, bouclier(taille))
        out.save(ICI / f'icone-officiel-{taille}.png')
        sorties[taille] = (base, out)
    if len(sys.argv) > 1:
        # aperçu : ligne du haut = avant, ligne du bas = après ; chaque taille agrandie sans lissage pour voir les pixels
        cases = [(128, 1), (48, 3), (32, 4), (16, 8)]
        larg = sum(t * k for t, k in cases) + 20 * (len(cases) + 1)
        ap = Image.new('RGBA', (larg, 2 * 128 + 60), (255, 255, 255, 255))
        x = 20
        for t, k in cases:
            avant, apres = sorties[t]
            ap.paste(avant.resize((t * k, t * k), Image.NEAREST), (x, 20), avant.resize((t * k, t * k), Image.NEAREST))
            ap.paste(apres.resize((t * k, t * k), Image.NEAREST), (x, 40 + 128), apres.resize((t * k, t * k), Image.NEAREST))
            x += t * k + 20
        ap.save(sys.argv[1])


if __name__ == '__main__':
    main()
