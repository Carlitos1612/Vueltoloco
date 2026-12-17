# Uso (desde static/): python3 ../agregar_prenda.py nombre-n foto_original
# Crea sin-fondo/nombre-n.webp (recorte) y img/nombre-n.jpg (660x880, blanco puro con sombra suave).
import sys
sys.path.insert(0, "..")
from PIL import Image
from rembg import remove, new_session
from fix2 import sobre_blanco
import numpy as np
from scipy import ndimage as nd
from PIL import ImageFilter

sesion = new_session("isnet-general-use")

def solido(r):
    """Las prendas son opacas: rellena lo semitransparente que rembg deja en telas blancas/negras."""
    m = nd.binary_fill_holes(np.asarray(r.getchannel("A")) > 8)
    lab, n = nd.label(m)
    tam = nd.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, [i + 1 for i, t in enumerate(tam) if t > 0.02 * m.sum()])
    m = nd.binary_erosion(m, iterations=1)   # quita el halo del borde
    r.putalpha(Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.8)))
    return r

def agregar(nombre, origen):
    foto = Image.open(origen).convert("RGB")
    r = remove(foto, session=sesion)
    r = solido(r)
    foto.putalpha(r.getchannel("A")); r = foto   # colores de la foto original: rembg ensucia las telas blancas
    r = r.crop(r.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
    r.thumbnail((600, 720))
    r.save(f"sin-fondo/{nombre}.webp", quality=95)
    sobre_blanco(nombre)

if __name__ == "__main__":
    agregar(sys.argv[1], sys.argv[2])
