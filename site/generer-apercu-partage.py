# SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
# SPDX-License-Identifier: AGPL-3.0-or-later
# Outil de poste (Pillow), 20/12/2026 : image d'aperçu des partages (Open Graph, 1200 x 630) -> site/accueil/apercu-partage.png.
# Logo redessiné d'après LOGO_SVG (site/identite.mjs), dessin en 4x puis réduction pour lisser.
#   python site/generer-apercu-partage.py
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ICI = Path(__file__).resolve().parent
L, H, K = 1200, 630, 4
MER, ECUME, VOILE, BLANC, BRUME = (19, 40, 59), (238, 243, 244), (255, 107, 26), (255, 255, 255), (169, 193, 202)

img = Image.new('RGB', (L * K, H * K), MER)
d = ImageDraw.Draw(img, 'RGBA')

def bez(p0, p1, p2, p3, n=40):
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * e for a, b, c, e in zip(p0, p1, p2, p3))
            for t in (i / n for i in range(n + 1))]

# Logo : repère 32 x 32 placé en (ox, oy) avec l'échelle s (pixels 4x par unité)
ox, oy, s = 90 * K, 165 * K, 9.4 * K
P = lambda x, y: (ox + x * s, oy + y * s)
d.ellipse([P(1, 1), P(31, 31)], fill=MER, outline=(127, 214, 208, 153), width=int(1.0 * s))
d.line([P(14, 6), P(14, 24)], fill=ECUME, width=int(1.6 * s))
d.polygon([P(*q) for q in bez((15, 7), (22.5, 11), (25.5, 17.5), (24, 23))] + [P(15, 23)], fill=BLANC)
d.polygon([P(*q) for q in bez((13, 10), (9, 14.5), (8, 19), (9, 22.5))] + [P(13, 22.5)], fill=ECUME + (204,))
# trait épais tracé par des disques rapprochés : bords nets, bouts arrondis
vague = bez((7, 26), (10, 24.6), (12.5, 27.2), (16, 26), 400) + bez((16, 26), (19.5, 24.8), (22, 24.6), (25, 26), 400)
for q in vague:
    x, y = P(*q); r = 0.8 * s
    d.ellipse([x - r, y - r, x + r, y + r], fill=VOILE)

F = 'C:/Windows/Fonts/'
gras = lambda t: ImageFont.truetype(F + 'segoeuib.ttf', t * K)
normal = lambda t: ImageFont.truetype(F + 'segoeui.ttf', t * K)
x0 = 450 * K
d.text((x0, 120 * K), 'Tourmentin', font=gras(40), fill=VOILE)
d.text((x0, 190 * K), 'Les faux sites', font=gras(64), fill=BLANC)
d.text((x0, 270 * K), 'copient tout.', font=gras(64), fill=BLANC)
d.text((x0, 350 * K), "Sauf l'adresse.", font=gras(64), fill=VOILE)
d.text((x0, 455 * K), "Extension gratuite qui repère les imitations", font=normal(28), fill=ECUME)
d.text((x0, 495 * K), "des sites officiels avant que vous ne saisissiez", font=normal(28), fill=ECUME)
d.text((x0, 535 * K), "vos identifiants.", font=normal(28), fill=ECUME)
d.text((90 * K, 535 * K), "tourmentin.fr", font=gras(28), fill=BRUME)

img.resize((L, H), Image.LANCZOS).save(ICI / 'accueil' / 'apercu-partage.png', optimize=True)
print('site/accueil/apercu-partage.png écrit')
