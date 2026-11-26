#!/usr/bin/env python3
"""Genera index.html y las páginas interiores de web-nueva/ a partir de scripts/partials/.
Uso:  python3 scripts/generar-paginas.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PART = ROOT / "partials"
OUT = ROOT.parent / "web-nueva"
rd = lambda n: (PART / n).read_text(encoding="utf-8")

TOP, PRE, HOME, INNER, BOTTOM = rd("top.html"), rd("preloader.html"), rd("home.html"), rd("inner.html"), rd("bottom.html")

PAGES = [  # slug, título, eyebrow
    ("experto-en", "Experto en", "Especialidades"),
    ("trayectoria", "Trayectoria", "Dr. Alejandro Escalante"),
    ("endourologia", "Endourología", "Especialidades"),
    ("laparoscopia", "Laparoscopia", "Especialidades"),
    ("cirugia-compleja", "Cirugía Compleja", "Especialidades"),
    ("academico", "Académico", "Formación y docencia"),
    ("contactame", "Contáctame", "Sedes y citas"),
    ("blog", "Blog", "Artículos y novedades"),
    ("campanas-quirurgicas", "Campañas quirúrgicas", "Juliaca · Cusco · Lima"),
]

def top(title, desc, slug, home):
    t = TOP.replace("{{TITLE}}", title).replace("{{DESC}}", desc)
    t = t.replace("{{BODYCLASS}}", ' class="is-loading"' if home else "")
    t = t.replace("{{PRELOADER}}", PRE if home else "")
    # marca la página actual en el menú
    menu_start = t.index('<nav class="menu"')
    head, menu = t[:menu_start], t[menu_start:]
    menu = menu.replace(f'<a href="{slug}.html">', f'<a href="{slug}.html" aria-current="page">', 1)
    return head + menu

(OUT / "index.html").write_text(
    top("Dr. Alejandro Escalante · Urólogo en Arequipa | Cirugía láser, laparoscopia y endourología",
        "Urólogo en Arequipa y Lima. Cirugía láser de próstata (HoLEP, MiLEP, ThuLEP), cirugía laparoscópica, endourología y cirugía de alta complejidad con recuperación rápida.",
        "index", True) + HOME + BOTTOM, encoding="utf-8")

for slug, title, eyebrow in PAGES:
    main = INNER.replace("{{TITLE_SHORT}}", title).replace("{{EYEBROW}}", eyebrow)
    (OUT / f"{slug}.html").write_text(
        top(f"{title} | Dr. Alejandro Escalante · Urólogo en Arequipa",
            f"{title} — Dr. Alejandro Escalante, urólogo en Arequipa y Lima.", slug, False) + main + BOTTOM,
        encoding="utf-8")
print("Páginas generadas:", 1 + len(PAGES))
