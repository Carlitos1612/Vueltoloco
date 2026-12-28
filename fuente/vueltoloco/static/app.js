const $ = s => document.querySelector(s);
const foto = (id, n = 1) => `static/img/${id}-${n}.jpg`;
const ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3 6.7 7.2.7-5.4 4.8 1.6 7.1L12 17.4l-6.4 3.7 1.6-7.1L1.800 9.2l7.200-.7z"/></svg>';
const MAS_VENDIDO = `<span class="mv">${ESTRELLA}Más vendido</span>`;
const recorte = (id, n = 1) => `static/sin-fondo/${id}-${n}.webp`;
const colones = n => "₡" + n.toLocaleString("de-DE");
const precio = (p, c = p.colores?.[0] || p) => c.precio ? colones(c.precio) + (c.antes ? ` <s>${colones(c.antes)}</s>` : "") : "Precio por mensaje";
const leer = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const col = (p, i = 0) => p.colores?.[i] || { id: p.id, nombre: "", fotos: p.fotos, precio: p.precio, antes: p.antes };
const nom = x => porId(x.id).nombre + (x.color ? " " + x.color : "");
const puntos = (p, sel = 0) => p.colores ? `<div class="colores">${p.colores.map((c, i) => `<button class="punto ${i === sel ? "sel" : ""}" data-c="${i}" style="--c:${c.hex}" aria-label="${c.nombre}" title="${c.nombre}"></button>`).join("")}</div>` : "";
const porId = id => PRODUCTOS.find(p => p.id === id);
// La bolsa viene de localStorage (editable por cualquiera en su navegador): se valida antes de pintarla.
let favs = leer("favs").filter(porId), bolsa = leer("bolsa").filter(x => x && porId(x.id) && ["S", "M", "L", "XL"].includes(x.talla)).map(x => ({ id: x.id, talla: x.talla, color: String(x.color || "").replace(/[^\p{L}\p{N} ]/gu, "").slice(0, 30) })), cat = "Todo", actual, talla = "M", color = 0;

function pintar() {
  const q = $("#buscar").value.toLowerCase();
  const ver = PRODUCTOS.filter(p =>
    (cat === "Todo" || p.cat === cat || (cat === "fav" && favs.includes(p.id))) &&
    (p.nombre + p.cat).toLowerCase().includes(q));
  $("#rejilla").innerHTML = ver.map(p => `<article data-id="${p.id}">
    <img src="${foto(p.id)}" alt="${p.nombre}" tabindex="0" loading="lazy">
    <button class="fav ${favs.includes(p.id) ? "si" : ""}" aria-label="Favorito">★</button>
    ${p.top ? MAS_VENDIDO : ""}<p>${p.nombre}<br><small>${precio(p)}</small></p>${puntos(p)}</article>`).join("");
  $("#vacio").hidden = ver.length > 0;
}

function abrir(id, ci = 0) {
  actual = porId(id); color = ci;
  const c = col(actual, ci);
  $("#fFoto").src = foto(c.id); $("#fNombre").textContent = actual.nombre + (c.nombre ? " " + c.nombre.toLowerCase() : "");
  $("#fPrecio").innerHTML = precio(actual, c); $("#fNota").textContent = actual.nota; $("#fNota").hidden = !actual.nota;
  $("#fTop").innerHTML = actual.top ? MAS_VENDIDO : ""; $("#fTop").hidden = !actual.top;
  $("#colores").innerHTML = puntos(actual, ci);
  $("#vistas").innerHTML = Array.from({ length: c.fotos }, (_, i) => `<img src="${foto(c.id, i + 1)}" alt="Vista ${i + 1}" tabindex="0">`).join("");
  $("#tallas").innerHTML = ["S", "M", "L", "XL"].map(t => `<button class="${t === talla ? "activo" : ""}">${t}</button>`).join("");
  $("#ficha").showModal();
}

function pintarBolsa() {
  $("#cuenta").textContent = bolsa.length;
  $("#lista").innerHTML = bolsa.map((x, i) => `<li>${nom(x)} (talla ${x.talla}) <button data-i="${i}">Quitar</button></li>`).join("")
    || "<li>Tu bolsa está vacía. Tocá una prenda para agregarla.</li>";
  $("#pedir").hidden = !bolsa.length;
  guardar("bolsa", bolsa);
}

$("#rejilla").onclick = e => {
  const card = e.target.closest("article"), id = card?.dataset.id;
  if (!id) return;
  if (e.target.matches(".punto")) {
    card.dataset.c = e.target.dataset.c;
    card.querySelector("img").src = foto(col(porId(id), +e.target.dataset.c).id);
    card.querySelector("small").innerHTML = precio(porId(id), col(porId(id), +e.target.dataset.c));
    card.querySelectorAll(".punto").forEach(b => b.classList.toggle("sel", b === e.target));
  } else if (e.target.matches(".fav")) {
    favs = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id];
    guardar("favs", favs); pintar();
  } else if (e.target.matches("img")) abrir(id, +(card.dataset.c || 0));
};
$("#rejilla").onkeydown = e => { if (e.key === "Enter" && e.target.matches("img")) abrir(e.target.parentNode.dataset.id, +(e.target.parentNode.dataset.c || 0)); };
$("#rejilla").onpointermove = e => {
  const a = e.target.closest("article");
  if (!a || e.pointerType !== "mouse") return;
  const r = a.getBoundingClientRect();
  a.style.transform = `perspective(600px) rotateY(${((e.clientX - r.x) / r.width - .5) * 12}deg) rotateX(${(.5 - (e.clientY - r.y) / r.height) * 12}deg)`;
};
$("#rejilla").onpointerout = e => { const a = e.target.closest("article"); if (a) a.style.transform = ""; };

$("#filtros").onclick = e => {
  if (!e.target.dataset.c) return;
  cat = e.target.dataset.c;
  document.querySelectorAll("#filtros button").forEach(b => b.classList.toggle("activo", b === e.target));
  pintar();
};
$("#buscar").oninput = pintar;
$("#tallas").onclick = e => {
  if (e.target.tagName !== "BUTTON") return;
  talla = e.target.textContent;
  [...$("#tallas").children].forEach(b => b.classList.toggle("activo", b === e.target));
};
$("#colores").onclick = e => { if (e.target.dataset.c) abrir(actual.id, +e.target.dataset.c); };
$("#agregar").onclick = () => { bolsa.push({ id: actual.id, talla, color: col(actual, color).nombre }); pintarBolsa(); $("#ficha").close(); };
$("#abrirBolsa").onclick = () => { $("#aviso").textContent = ""; $("#bolsa").showModal(); };
$("#lista").onclick = e => { if (e.target.dataset.i) { bolsa.splice(e.target.dataset.i, 1); pintarBolsa(); } };
document.querySelectorAll(".cerrar").forEach(b => b.onclick = () => b.closest("dialog").close());

$("#pedir").onclick = () => {
  const texto = "Hola Vueltoloco, quiero pedir:\n" + bolsa.map(x => `- ${nom(x)}, talla ${x.talla}${(pr => pr ? ", " + colones(pr) : "")(porId(x.id).colores?.find(k => k.nombre === x.color)?.precio ?? porId(x.id).precio)}`).join("\n");
  if (WHATSAPP) {
    const w = Object.assign(document.createElement("a"), { href: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, target: "_blank", rel: "noopener", textContent: "Abrir WhatsApp con mi pedido" });
    $("#aviso").replaceChildren(w);
    w.click();
    return;
  }
  navigator.clipboard?.writeText(texto);
  $("#aviso").innerText = texto + "\n\nCopiá este texto y pegalo en el mensaje.";
  const l = Object.assign(document.createElement("a"), { href: "https://ig.me/m/vueltolocoo", target: "_blank", rel: "noopener", textContent: "Abrir el chat de Instagram" });
  $("#aviso").append(document.createElement("br"), l);
};

let vueltas = 0, ultima;
const azar = l => l[Math.floor(Math.random() * l.length)];
// Un outfit = una prenda de arriba al azar (nunca la misma dos veces seguidas) + un pantalón
$("#girar").onclick = () => {
  $("#girar").style.transform = `rotate(${++vueltas * 720}deg)`;
  const arriba = azar(PRODUCTOS.filter(x => x.cat !== "Jeans" && x.id !== ultima)), pantalon = azar(PRODUCTOS.filter(x => x.cat === "Jeans"));
  ultima = arriba.id;
  const ci = arriba.colores ? Math.floor(Math.random() * arriba.colores.length) : 0, c = col(arriba, ci);
  $("#llevar").hidden = true;
  setTimeout(() => {
    $("#outfit").innerHTML = `<img src="${recorte(c.id, 1)}" data-id="${arriba.id}" data-c="${ci}" alt="${arriba.nombre} ${c.nombre}">`
      + (pantalon ? `<img src="${recorte(pantalon.id, 1)}" data-id="${pantalon.id}" alt="${pantalon.nombre}">` : "");
    $("#llevar").hidden = false;
  }, 900);
  $("#llevar").onclick = () => {
    bolsa.push({ id: arriba.id, talla: "M", color: c.nombre });
    if (pantalon) bolsa.push({ id: pantalon.id, talla: "M", color: "" });
    pintarBolsa(); $("#bolsa").showModal();
  };
};
$("#outfit").onclick = e => { if (e.target.dataset.id) abrir(e.target.dataset.id, +e.target.dataset.c); };
addEventListener("scroll", () => $("#sol").style.transform = `rotate(${scrollY / 3}deg)`, { passive: true });

// Prendas arrastrables de la portada
let z = 1;
[["iceroll", 2, 6], ["eclipse", 28, 0], ["shine", 58, 8], ["vino", 16, 44], ["flor", 50, 40]].forEach(([id, x, y], i) => {
  const im = new Image();
  im.src = foto(id); im.alt = (porId(id) || porId("negro")).nombre; im.draggable = false;
  Object.assign(im.style, { left: x + "%", top: y + "%", rotate: (i % 2 ? 6 : -7) + "deg" });
  im.onpointerdown = e => {
    im.setPointerCapture(e.pointerId); im.style.zIndex = ++z;
    const dx = e.clientX - im.offsetLeft, dy = e.clientY - im.offsetTop;
    im.onpointermove = m => Object.assign(im.style, { left: m.clientX - dx + "px", top: m.clientY - dy + "px" });
    im.onpointerup = im.onpointercancel = () => im.onpointermove = null;
  };
  $("#mesa").append(im);
});
pintar(); pintarBolsa();

// Los colores se mezclan según el área visible
const area = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) document.body.dataset.tono = e.target.dataset.tono; }), { rootMargin: "-50% 0px -50% 0px" });
document.querySelectorAll("section[data-tono],main[data-tono],footer[data-tono]").forEach(s => area.observe(s));
const ver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visto"); ver.unobserve(e.target); } }));
document.querySelectorAll("h2,#pasos li").forEach(x => { x.classList.add("aparece"); ver.observe(x); });

$("#vistas").onclick = e => { if (e.target.src) $("#fFoto").src = e.target.src; };
$("#vistas").onkeydown = e => { if (e.key === "Enter") $("#fFoto").src = e.target.src; };

// Video: botón de sonido y pausa cuando no se ve
const vid = $("#vid");
$("#sonido").onclick = () => { vid.muted = !vid.muted; vid.currentTime = vid.muted ? vid.currentTime : 0; vid.play(); $("#sonido").textContent = vid.muted ? "Activar sonido" : "Silenciar"; };
new IntersectionObserver(([e]) => e.isIntersecting ? vid.play().catch(() => {}) : vid.pause(), { threshold: .3 }).observe(vid);

// Hoja de stickers: se arrastran, se "pegan" al soltar y se pueden barajar
(() => {
  const hoja = document.getElementById("hoja"); if (!hoja) return;
  const st = [...hoja.querySelectorAll(".sticker")], movidos = new Set();
  let z = 10;
  const rot = () => (Math.random() * 28 - 14).toFixed(1) + "deg";
  const limitar = (el, x, y) => [Math.min(Math.max(x, 0), hoja.clientWidth - el.offsetWidth), Math.min(Math.max(y, 0), hoja.clientHeight - el.offsetHeight)];
  const poner = (el, x, y) => { [x, y] = limitar(el, x, y); el.style.left = x + "px"; el.style.top = y + "px"; };
  function repartir(animar) {
    const W = hoja.clientWidth, H = hoja.clientHeight, angosto = W < 560, top0 = 90;
    const orden = [...st].sort(() => Math.random() - .5);
    orden.forEach((el, i) => {
      const w = el.offsetWidth || 150, h = el.offsetHeight || 150;
      const cols = angosto ? 2 : 4, fila = Math.floor(i / cols), col = i % cols;
      const celdaW = W / cols, celdaH = angosto ? (H - top0) / 2 : H - top0;
      const x = col * celdaW + (celdaW - w) / 2 + (Math.random() * 30 - 15), y = top0 + fila * celdaH + Math.max(0, (celdaH - h) / 2) + (Math.random() * 30 - 15);
      el.classList.toggle("viaja", !!animar);
      el.style.rotate = rot(); poner(el, x, y);
    });
    if (animar) setTimeout(() => st.forEach(e => e.classList.remove("viaja")), 700);
  }
  st.forEach(el => {
    el.onpointerdown = e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      const dx = e.clientX - el.offsetLeft, dy = e.clientY - el.offsetTop; let mov = false;
      el.classList.add("agarrado"); el.style.zIndex = ++z;
      el.onpointermove = m => { mov = true; poner(el, m.clientX - dx, m.clientY - dy); };
      el.onpointerup = el.onpointercancel = () => {
        el.onpointermove = el.onpointerup = el.onpointercancel = null; el.classList.remove("agarrado");
        el.classList.remove("pegado"); void el.offsetWidth; el.classList.add("pegado");
        if (mov) { el.style.rotate = rot(); movidos.add(el); if (movidos.size === st.length) document.getElementById("listo").hidden = false; }
      };
    };
    el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.classList.remove("pegado"); void el.offsetWidth; el.classList.add("pegado"); } };
  });
  document.getElementById("barajar").onclick = () => { document.getElementById("listo").hidden = true; movidos.clear(); repartir(true); };
  const iniciar = () => repartir(false);
  st.every(i => i.complete) ? iniciar() : Promise.all(st.map(i => i.decode().catch(() => {}))).then(iniciar);
  let ancho = hoja.clientWidth; new ResizeObserver(() => { if (hoja.clientWidth !== ancho) { ancho = hoja.clientWidth; repartir(false); } }).observe(hoja);
})();

// Nuevo lanzamiento: cada prenda alterna frente y espalda; se toca para ver la ficha
(() => {
  const sec = document.getElementById("nuevo"), lista = document.getElementById("nuevoLista");
  const ps = ["eclipse", "shine"].map(porId).filter(Boolean);
  if (!ps.length) { sec.remove(); return; }
  const lento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  ps.forEach(p => {
    const d = document.createElement("div"); d.className = "nuevoItem";
    d.innerHTML = `<button type="button" class="nuevoFoto" aria-label="Ver ${p.nombre}"><img alt=""></button>
      <h3></h3><p class="nuevoNota"></p><p class="nuevoPrecio">${precio(p)}</p><button type="button" class="boton">Ver ficha</button>`;
    d.querySelector("h3").textContent = p.nombre; d.querySelector(".nuevoNota").textContent = p.nota || "";
    const img = d.querySelector("img"); let v = 1;
    const poner = () => { img.src = foto(p.id, v); img.alt = p.nombre + (v === 1 ? ", vista de frente" : ", vista de espalda"); };
    const girar = () => { v = v === 1 ? 2 : 1; poner(); };
    poner();
    d.querySelector(".nuevoFoto").onclick = girar; d.querySelector(".boton").onclick = () => abrir(p.id);
    if (!lento) setInterval(girar, 3200);
    lista.append(d);
  });
})();
