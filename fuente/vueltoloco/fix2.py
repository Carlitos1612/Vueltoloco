# Corrige parches blancos: la foto se rehace desde el recorte limpio sobre blanco puro con sombra suave.
from PIL import Image, ImageDraw, ImageFilter, ImageChops

def sobre_blanco(nombre):
    r = Image.open(f"sin-fondo/{nombre}.webp").convert("RGBA")
    k = min(600 / r.width, 720 / r.height)
    r = r.resize((round(r.width * k), round(r.height * k)), Image.LANCZOS)
    pos = ((660 - r.width) // 2, (880 - r.height) // 2)
    lienzo = Image.new("RGBA", (660, 880), (255, 255, 255, 255))
    a = Image.new("L", (660, 880), 0); a.paste(r.getchannel("A"), (pos[0], pos[1] + 10))
    sombra = Image.new("RGBA", (660, 880), (0, 0, 0, 0))
    sombra.putalpha(a.filter(ImageFilter.GaussianBlur(10)).point(lambda v: v * 0.22))
    lienzo.alpha_composite(sombra); lienzo.alpha_composite(r, pos)
    lienzo.convert("RGB").point(lambda v: 255 if v >= 248 else v).save(f"img/{nombre}.jpg", quality=92)

def cuello_hibisco():
    p = "sin-fondo/hibisco-2.webp"; r = Image.open(p).convert("RGBA")
    if r.height > 470: r = r.crop((0, 14, r.width, r.height))   # ya estaba retocado: vuelve al original
    g = Image.new("RGBA", (r.width, r.height + 14), (0, 0, 0, 0)); g.paste(r, (0, 14))
    xs = [x for x in range(r.width) if r.getpixel((x, 3))[3] > 20]
    x0, x1 = min(xs), max(xs)
    d = ImageDraw.Draw(g)
    pol = [(x0 - 2, 40), (x0 - 2, 16), (x0 + 8, 2), (x1 - 8, 2), (x1 + 2, 16), (x1 + 2, 40)]
    d.polygon(pol, fill=(252, 252, 253, 255)); d.line(pol[1:5], fill=(214, 214, 220, 255), width=1)
    g.alpha_composite(r, (0, 14))   # el bordado queda encima
    g.save(p, quality=95)

if __name__ == "__main__":
    for n in ("arana-1", "iceblanca-2"): sobre_blanco(n)
    cuello_hibisco()
