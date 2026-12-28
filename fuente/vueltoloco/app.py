from flask import Flask, render_template

app = Flask(__name__)

# ===== EDITÁ AQUÍ =====
WHATSAPP = "50672913082"   # si queda vacío, el pedido va por Instagram

# (foto, nombre, categoría, cantidad de fotos, precio, precio anterior)  precio None = "por mensaje"
CATALOGO = [
    ("blessed", "Vueltoloco hoodie burgundy", "Hoodies", 3, 23500, None),
    ("trust", "Vueltoloco Trust the Process hoodie", "Hoodies", 1, 23500, None),
    ("arana", "Hoodie Araña", "Hoodies", 3, 23500, None),
    ("huesos", "Hoodie Corazón de Huesos", "Hoodies", 3, 23500, None),
    ("rosas", "Hoodie V con rosas", "Hoodies", 3, 23500, None),
    ("letras", "Hoodie blanco Vuelto Loco", "Hoodies", 1, 23500, None),
    ("icaro", "Camiseta Sun & Icarus celeste", "Camisetas", 2, 13500, 14600),
    ("cupido", "Camiseta Cupido", "Camisetas", 1, 13250, 14500),
    ("ojo", "Camiseta Ojo Alado", "Camisetas", 1, 13250, 14500),
    ("dientes", "Camiseta Trust the Process", "Camisetas", 2, 13250, 14500),
    ("wordmark", "Broken Smile tee", "Camisetas", 2, 12450, 13900),
    ("ojocromo", "Camiseta The Eye Never Blinks", "Camisetas", 2, 13250, 14500),
    ("negro", "Stardust Hoodie", "Hoodies", 3, 23500, None),
    ("iceroll", "Ice Roll hoodie", "Hoodies", 2, 21000, None),
    ("labios", "Hoodie brillos Labios negro", "Hoodies", 3, 26500, None),
    ("labiosb", "Hoodie brillos Labios blanco con cierre", "Hoodies", 3, 26350, None),
    ("caligrafia", "Hoodie negro Vuelto Loco caligrafía", "Hoodies", 3, 23500, None),
    ("blessedzip", "Hoodie Blessed negro con cierre", "Hoodies", 2, 26350, None),
    ("telarana", "Spider hoodie celeste con cierre", "Hoodies", 2, 26350, None),
    ("mininegra", "Camiseta Vueltoloco minimalista", "Camisetas", 2, 9000, 9500),
    ("create", "I was created to create", "Camisetas", 2, 13900, 14600),
    ("lovers", "For all the lovers", "Camisetas", 2, 12800, 13250),
    ("iceblanca", "Camiseta Ice Roll blanca", "Camisetas", 2, 13250, 14500),
    ("hibisco", "Camisa Hibisco blanca", "Camisas", 3, 13250, 14500),
    ("since", "Camisa negra Since 2024", "Camisas", 2, 13250, 14500),
    ("norisk", "Camiseta No risk, no story", "Camisetas", 2, 13850, 14500),
    ("quetzal", "Camiseta Quetzal Monteverde Cloud forest", "Camisetas", 2, 13250, 14500),
    ("flor", "Camiseta Mente Flor", "Camisetas", 2, 14250, None),
    ("shine", "Shine Baggy Jeans", "Jeans", 2, 23250, None),
    ("eclipse", "Eclipse Hoodie", "Hoodies", 3, 23850, None),
    ("jeans", "Jeans Blessed", "Jeans", 1, 21000, None),
    ("cruces", "Jeans Cruces", "Jeans", 3, 21000, None),
]

# Prendas con varios colores: id principal -> [(foto, nombre del color, color del círculo, cantidad de fotos, precio, precio anterior)]
# precio y precio anterior son opcionales: solo si ese color cuesta distinto
COLORES = {
    "create": [("create", "Café", "#5a3a24", 2), ("createn", "Negro", "#141414", 2), ("createb", "Blanco", "#f6f6f6", 2)],
    "mininegra": [("mininegra", "Negro", "#141414", 2, 9000, 9500), ("miniblanca", "Blanco", "#f6f6f6", 2, 9500, None)],
    "negro": [("negro", "Negro", "#141414", 3), ("vino", "Burgundy", "#5c1a26", 2)],
}


# Detalle que se muestra en la ficha del producto
TOP = {"create", "iceroll", "icaro", "negro", "trust"}  # prendas con la insignia Más vendido
NOTAS = {"mininegra": "Vueltoloco bordado al frente.",
         "shine": "Shine Baggy combina un denim negro lavado con delicados detalles de pedrería distribuidos por toda la prenda, creando un efecto único que aporta brillo y personalidad en tus outfit."}


@app.route("/")
def inicio():
    productos = [{"id": i, "nombre": n, "cat": c, "fotos": f, "precio": p, "antes": a, "nota": NOTAS.get(i, ""), "top": i in TOP,
                  "colores": [{"id": c[0], "nombre": c[1], "hex": c[2], "fotos": c[3], "precio": c[4] if len(c) > 4 else p, "antes": c[5] if len(c) > 5 else a}
                             for c in COLORES.get(i, [])] or None}
                 for i, n, c, f, p, a in CATALOGO]
    categorias = sorted({p["cat"] for p in productos})
    return render_template("index.html", productos=productos, categorias=categorias, whatsapp=WHATSAPP)


if __name__ == "__main__":
    app.run(debug=True)
