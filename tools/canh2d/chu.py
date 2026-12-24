"""Đổi chữ trong SVG thành nét vẽ, vì <img> và canvas không dùng được phông của trang.
Phông: Montserrat (OFL). Dùng: from chu import net, doi"""
import re
from functools import lru_cache
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

PHONG = "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"


@lru_cache(None)
def phong(w=900):
    f = instantiateVariableFont(TTFont(PHONG), {"wght": w})
    return f, f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm


def net(t, x, y, s, w=900, neo="middle"):
    """Đường vẽ của chuỗi t, cỡ s, canh theo neo tại (x, y)."""
    _, gs, cm, em = phong(w)
    g = [cm[ord(c)] for c in t]
    k = s / em
    rong = sum(gs[n].width for n in g) * k
    x0 = x - (rong / 2 if neo == "middle" else rong if neo == "end" else 0)
    p = SVGPathPen(gs, ntos=lambda v: ("%.1f" % v).rstrip("0").rstrip("."))
    for n in g:
        gs[n].draw(TransformPen(p, (k, 0, 0, -k, x0, y)))
        x0 += gs[n].width * k
    return p.getCommands()


def doi(svg):
    def f(m):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', m[1]))
        con = "".join(f' {k}="{a[k]}"' for k in ("fill", "transform", "opacity", "stroke", "stroke-width", "stroke-linejoin", "paint-order") if k in a)
        return f'<path d="{net(m[2], float(a["x"]), float(a["y"]), float(a["font-size"]), int(a.get("font-weight", 900)), a.get("text-anchor", "start"))}"{con}/>'
    return re.sub(r"<text ([^>]*)>([^<]*)</text>", f, svg)
