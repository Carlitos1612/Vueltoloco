# Quita los parches de fondo más oscuro que quedaron en algunas fotos.
import io
from PIL import Image, ImageDraw, ImageFilter, ImageChops

ESPEJO = {"dientes-1": 326, "ojocromo-1": 326, "iceblanca-2": 325, "cupido-1": 326}   # eje de simetría
DESDE_X = 500
POLIGONOS = {
    "arana-1": ([(152,642),(165,655),(181,673),(200,668),(250,658),(300,656),(340,657),(400,660),(450,667),(482,674),
                 (490,664),(507,643),(510,645),(514,668),(504,704),(490,732),(300,736),(166,732),(150,690),(140,650)],
                [[(151,643),(115,698)], [(508,643),(576,742)]]),
    "hibisco-1": ([(76,499),(122,494),(143,478),(140,510),(136,540),(135,662),(150,668),(150,700),(76,700),(76,499)], []),
}

def corregir(lienzo, nombre, vacio):
    """lienzo: imagen de 660x880; vacio: color con el que se borra."""
    if nombre in ESPEJO:
        c = ESPEJO[nombre]
        volteada = ImageChops.offset(lienzo.transpose(Image.FLIP_LEFT_RIGHT), 2 * c - 659, 0)
        lienzo.paste(volteada.crop((DESDE_X, 0, 660, 880)), (DESDE_X, 0))
    if nombre in POLIGONOS:
        poligono, lineas = POLIGONOS[nombre]
        d = ImageDraw.Draw(lienzo)
        d.polygon(poligono, fill=vacio)
        for l in lineas:
            d.line(l, fill=vacio, width=11)
    return lienzo

def foto(img, nombre):
    out = corregir(img.convert("RGB"), nombre, (255, 255, 255))
    return out.point(lambda v: 255 if v >= 248 else v)   # casi blanco -> blanco puro

def recorte(img, nombre):
    img = img.convert("RGBA")
    k = min(600 / img.width, 720 / img.height)
    g = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    lienzo = Image.new("RGBA", (660, 880), (0, 0, 0, 0))
    lienzo.paste(g, ((660 - g.width) // 2, (880 - g.height) // 2))
    out = corregir(lienzo, nombre, (0, 0, 0, 0))
    out = out.crop(out.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
    out.thumbnail((600, 720))
    return out

NOMBRES = list(ESPEJO) + list(POLIGONOS) + ["iceblanca-1", "ojocromo-2"]
