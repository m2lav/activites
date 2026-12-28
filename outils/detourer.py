"""Prépare les images d'un univers : détourage des personnages et compression.

    python outils/detourer.py personnage entree.png sortie.webp [hauteur]
    python outils/detourer.py decor      entree.png sortie.webp [largeur]

Les personnages sont dessinés sur fond blanc uni. Le fond est retiré à partir
des bords, puis dans les espaces fermés (sous un bras, dans une mèche) ; le blanc
du dessin (dents, reflets du casque ou de l'œil) se reconnaît à ce qui l'entoure.
Le liseré blanc du contour est recoloré, sinon il se voit sur fond foncé.

Les conditions de Canva demandent de garder la mention d'origine IA. L'export
la porte, mais avec le nom et le compte de son auteur : on réécrit donc ici la
seule mention d'origine, sans donnée personnelle.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ORIGINE = """<?xpacket begin='' id='W5M0MpCehiHzreSzNTczkc9d'?>
<x:xmpmeta xmlns:x='adobe:ns:meta/'><rdf:RDF xmlns:rdf='http://www.w3.org/1999/02/22-rdf-syntax-ns#'>
<rdf:Description rdf:about='' xmlns:c='https://canva.com/export' xmlns:Iptc4xmpExt='http://iptc.org/std/Iptc4xmpExt/2008-02-29/' xmlns:xmp='http://ns.adobe.com/xap/1.0/'>
<c:ContainsAiGeneratedContent>Yes</c:ContainsAiGeneratedContent>
<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/compositeWithTrainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType>
<xmp:CreatorTool>Canva AI</xmp:CreatorTool>
</rdf:Description></rdf:RDF></x:xmpmeta>
<?xpacket end='r'?>""".encode('utf-8')


def personnage(entree, sortie, hauteur):
    rvb = np.asarray(Image.open(entree).convert('RGB')).astype(np.float32)
    h, l, _ = rvb.shape
    clair = rvb.min(axis=2) > 244
    zones, n = nd.label(clair)
    bords = set(np.unique(np.concatenate([zones[0], zones[-1], zones[:, 0], zones[:, -1]]))) - {0}
    fond = np.isin(zones, list(bords))

    # Espaces fermés : tout blanc enclos est du fond, sauf s'il est bordé de
    # rouge (dents), de gris clair (reflet du casque) ou de noir (œil).
    for i, boite in enumerate(nd.find_objects(zones), 1):
        if i in bords or boite is None:
            continue
        z = zones == i
        if z.sum() < 4:
            continue
        ep = max(2, round(h / 250))
        tour = nd.binary_dilation(z, iterations=ep * 2) & ~nd.binary_dilation(z, iterations=ep)
        r, v, b = np.median(rvb[tour], axis=0)
        # Les dents sont petites, et leur tour mêle rouge et peau : une part suffit.
        t = rvb[tour]
        rouge = (t[:, 0] > 120) & (t[:, 1] < 110) & (t[:, 0] - t[:, 1] > 70) & (t[:, 2] < 125)
        bouche = rouge.mean() > 0.15 and z.sum() < h * l * 0.002
        gris = max(r, v, b) - min(r, v, b) < 22 and r > 110
        oeil = max(r, v, b) < 90 and b - r < 20
        if not (bouche or gris or oeil):
            fond |= z

    # Contour : couleur prise à l'intérieur, transparence déduite du mélange au blanc.
    ep = max(1, round(h / 500))
    coeur = ~nd.binary_dilation(fond, iterations=ep + 1)
    lisere = ~fond & ~coeur
    _, (iy, ix) = nd.distance_transform_edt(~coeur, return_indices=True)
    pleine = rvb[iy, ix]
    ecart = 255 - pleine
    a = ((255 - rvb) * ecart).sum(2) / np.maximum((ecart ** 2).sum(2), 1)
    alpha = np.where(fond, 0, np.where(lisere, np.clip(a, 0, 1), 1))
    sorties = np.dstack([np.where(lisere[..., None] | fond[..., None], pleine, rvb), alpha * 255])
    im = Image.fromarray(sorties.round().astype(np.uint8), 'RGBA')
    im = im.crop(im.getchannel('A').point(lambda x: 255 * (x > 20)).getbbox())
    if im.height > hauteur:
        im = im.resize((round(im.width * hauteur / im.height), hauteur), Image.LANCZOS)
    im.save(sortie, quality=88, method=6, xmp=ORIGINE)
    print(sortie, im.size)


def decor(entree, sortie, largeur):
    im = Image.open(entree).convert('RGB')
    if im.width > largeur:
        im = im.resize((largeur, round(im.height * largeur / im.width)), Image.LANCZOS)
    im.save(sortie, quality=82, method=6, xmp=ORIGINE)
    print(sortie, im.size)


if __name__ == '__main__':
    genre, entree, sortie = sys.argv[1:4]
    if genre == 'personnage':
        personnage(entree, sortie, int(sys.argv[4]) if len(sys.argv) > 4 else 720)
    else:
        decor(entree, sortie, int(sys.argv[4]) if len(sys.argv) > 4 else 2048)
