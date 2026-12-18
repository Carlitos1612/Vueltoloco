# Vueltoloco

Sitio web de la marca de ropa @vueltoloco (Monteverde, Costa Rica).

## Estructura
- `public/index.html`: el sitio publicado (una sola pagina con fotos, video y estilos incluidos).
- `fuente/`: proyecto Flask original (`app.py`, `templates/`, `static/`) para editar prendas y precios.
- `vercel.json`: indica a Vercel que publique la carpeta `public`.

## Como se publica
Todo cambio entra por pull request. Al hacer merge a `main`, Vercel publica solo.

## Agregar o cambiar prendas
Editar la lista `CATALOGO` en `fuente/app.py` y las fotos en `fuente/static/img/`, y regenerar con `python3 construir.py ../../public/index.html` (desde `fuente/vueltoloco`).

## Seguridad

- `vercel.json` agrega cabeceras de seguridad (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy). Si agregas un servicio externo nuevo (fuentes, analíticas, videos), hay que permitirlo en la CSP o el navegador lo bloqueará.
- El sitio es estático: no tiene formularios, base de datos ni claves. Los pedidos salen por WhatsApp/Instagram.
- No subas archivos `.env`, claves ni contraseñas al repositorio.
