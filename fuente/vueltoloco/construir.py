# Genera public/index.html (un solo archivo con todo incluido): python3 construir.py salida.html
import base64, glob, os, json, sys
import app
html = app.app.test_client().get('/').get_data(as_text=True)
def uri(p):
    m = {'.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4'}[os.path.splitext(p)[1]]
    return f"data:{m};base64," + base64.b64encode(open(p, 'rb').read()).decode()
files = {p: uri(p) for p in glob.glob('static/img/*') + glob.glob('static/sin-fondo/*')}
css = open('static/style.css', encoding='utf-8').read()
js = open('static/app.js', encoding='utf-8').read()
js = js.replace("`static/img/${id}-${n}.jpg`", "MAPA[`static/img/${id}-${n}.jpg`]").replace("`static/sin-fondo/${id}-${n}.webp`", "MAPA[`static/sin-fondo/${id}-${n}.webp`]")
html = html.replace('<link rel="stylesheet" href="static/style.css">', '<style>' + css + '</style>')
html = html.replace('<script src="static/app.js"></script>', '<script>const MAPA=' + json.dumps(files) + ';</script><script>' + js + '</script>')
for p in ['static/letras.png', 'static/solcito.mp4', 'static/poster.jpg', 'static/img/logo.jpg'] + glob.glob('static/stickers/*'):
    html = html.replace(p, uri(p))
open(sys.argv[1], 'w', encoding='utf-8').write(html)
