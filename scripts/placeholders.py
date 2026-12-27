"""Draws the designed placeholder images. Replace the JPGs in public/images with real photos."""
import io, math, random
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)
CHALK, VOLT, STEEL = "#f2efe8", "#c5ff35", "#8a9099"

def plate(x, y, rx, ry, w=26):
    return (f'<rect x="{x-w/2}" y="{y-ry}" width="{w}" height="{2*ry}" rx="9" fill="url(#iron)" stroke="url(#edge)" stroke-width="3"/>')

def barbell(cx, cy, s):
    g = f'<rect x="{cx-430*s}" y="{cy-9*s}" width="{860*s}" height="{18*s}" rx="{9*s}" fill="url(#steel)"/>'
    for side in (-1, 1):
        for off, r in ((250, 190), (292, 165), (330, 135)):
            g += plate(cx + side*off*s, cy, 0, r*s, 36*s)
    return g

def kettle(x, y, r):
    return (f'<path d="M{x-r*.62} {y-r*.55} C{x-r*.9} {y-r*2.1} {x+r*.9} {y-r*2.1} {x+r*.62} {y-r*.55}" fill="none" stroke="url(#steel)" stroke-width="{r*.26}" stroke-linecap="round"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#ball)"/><rect x="{x-r*.6}" y="{y+r*.82}" width="{r*1.2}" height="{r*.2}" fill="#0b0c0f"/>')

def ring(x, y, r):
    return (f'<rect x="{x-9}" y="0" width="18" height="{y-r}" fill="#2a2e35"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="url(#steel)" stroke-width="{r*.2}"/>')

def figure(x, y, h, pose, fill="#06070a", rim=None):
    """A backlit training silhouette. x,y is the point between the feet; h is standing height."""
    u = h / 100
    P = {  # head, shoulder, hip, then limbs as polylines
        "press":  ((0,-86), (0,-72), (0,-44), [[(-7,-72),(-17,-86),(-15,-104)], [(7,-72),(17,-86),(15,-104)], [(-4,-44),(-11,-23),(-14,0)], [(4,-44),(11,-23),(14,0)]], [(-31,-104),(31,-104)]),
        "squat":  ((4,-66), (2,-53), (-7,-27), [[(2,-52),(15,-45),(26,-52)], [(-7,-27),(14,-26),(9,0)], [(-7,-27),(-20,-19),(-12,0)]], None),
        "lunge":  ((2,-78), (1,-64), (-1,-36), [[(1,-63),(-12,-50),(-10,-36)], [(1,-63),(13,-52),(17,-40)], [(-1,-36),(20,-28),(21,0)], [(-1,-36),(-18,-12),(-36,0)]], None),
        "swing":  ((-5,-82), (-4,-68), (-7,-41), [[(-4,-67),(10,-60),(27,-62)], [(-7,-41),(1,-22),(-2,0)], [(-7,-41),(-16,-21),(-19,0)]], None),
        "stand":  ((0,-88), (0,-73), (0,-44), [[(-8,-72),(-13,-56),(-12,-40)], [(8,-72),(13,-56),(12,-40)], [(-4,-44),(-7,-22),(-8,0)], [(4,-44),(7,-22),(8,0)]], None),
        "reach":  ((-2,-84), (-1,-70), (2,-43), [[(-1,-69),(14,-78),(27,-94)], [(-1,-69),(-15,-60),(-26,-64)], [(2,-43),(15,-25),(13,-3)], [(2,-43),(-9,-20),(-25,-8)]], None),
    }
    head, sh, hip, limbs, bar = P[pose]
    pt = lambda p: f"{x+p[0]*u},{y+p[1]*u}"
    def body(col, dx=0):
        g = f'<g transform="translate({dx} 0)" stroke="{col}" fill="none" stroke-linecap="round" stroke-linejoin="round">'
        g += f'<polyline points="{pt(sh)} {pt(hip)}" stroke-width="{16*u}"/>'
        g += "".join(f'<polyline points="{" ".join(pt(p) for p in l)}" stroke-width="{7.2*u}"/>' for l in limbs)
        g += f'<circle cx="{x+head[0]*u}" cy="{y+head[1]*u}" r="{7*u}" fill="{col}" stroke="none"/>'
        if bar:
            g += f'<polyline points="{pt(bar[0])} {pt(bar[1])}" stroke-width="{2.4*u}"/>'
            g += "".join(f'<polyline points="{x+(bx+d)*u},{y+(bar[0][1]-9)*u} {x+(bx+d)*u},{y+(bar[0][1]+9)*u}" stroke-width="{3.6*u}"/>' for bx in (bar[0][0], bar[1][0]) for d in (-2.4, 2.4))
        if pose == "swing": g += f'<circle cx="{x+30*u}" cy="{y-58*u}" r="{6.5*u}" fill="{col}" stroke="none"/>'
        return g + "</g>"
    return (body(rim, 1.1*u) if rim else "") + body(fill)

def art(name, W, H):
    cx, cy = W/2, H/2
    r = random.Random(name)
    if name == "training":
        return f'<rect y="{H*.86}" width="{W}" height="{H*.14}" fill="#08090c"/>' + figure(cx, H*.87, H*.6, "press", rim="#e9b27a")
    if name == "adult":
        return (f'<rect y="{H*.84}" width="{W}" height="{H*.16}" fill="#08090c"/>' + figure(W*.32, H*.85, H*.55, "reach", rim="#d9d3c6")
                + figure(W*.72, H*.85, H*.5, "lunge", rim="#d9d3c6") + f'<circle cx="{W*.54}" cy="{H*.27}" r="52" fill="url(#ball)" stroke="url(#edge)" stroke-width="3"/>')
    if name.startswith("community"):
        poses = ["press", "squat", "swing", "lunge", "stand", "reach"]
        g = f'<rect y="{H*.9}" width="{W}" height="{H*.1}" fill="#08090c"/>'
        for i in range(9):
            back = i % 2
            g += figure(W*(.06 + i*.11) + r.uniform(-18, 18), H*(.88 if back else .97), H*(.55 if back else .72), r.choice(poses),
                        fill="#121419" if back else "#050608", rim=None if back else r.choice(["#e0a96d", "#8fa9d6"]))
        return g
    if name == "crossfit": return ring(W*.36, H*.5, 130) + ring(W*.67, H*.62, 130)
    if name == "weights": return f'<g transform="rotate(-14 {cx} {cy})">{barbell(cx, cy+60, .95)}</g>'
    if name == "personal":
        return (f'<circle cx="{cx}" cy="{cy}" r="290" fill="none" stroke="url(#steel)" stroke-width="30"/>'
                + "".join(f'<line x1="{cx}" y1="{cy-250}" x2="{cx}" y2="{cy-(222 if i%5 else 195)}" stroke="{CHALK}" stroke-opacity=".6" stroke-width="{3 if i%5 else 8}" transform="rotate({i*6} {cx} {cy})"/>' for i in range(60))
                + f'<line x1="{cx}" y1="{cy}" x2="{cx+150}" y2="{cy-140}" stroke="{VOLT}" stroke-width="12"/><circle cx="{cx}" cy="{cy}" r="22" fill="{CHALK}"/>')
    if name == "aerobics":
        g = ""
        for i, w in enumerate((620, 500, 380)):
            y = H*.74 - i*105
            g += f'<path d="M{cx-w/2} {y} l46 -46 h{w-92} l46 46 v58 h-{w} z" fill="url(#iron)" stroke="url(#edge)" stroke-width="3"/>'
        return g
    if name == "zumba":
        return "".join(f'<circle cx="{W*.5}" cy="{H*.56}" r="{60+i*62}" fill="none" stroke="{VOLT if i==3 else CHALK}" stroke-opacity="{.85-i*.085}" stroke-width="{26-i*2.4}" stroke-dasharray="{120+i*60} {50+i*14}" transform="rotate({i*37} {W*.5} {H*.56})"/>' for i in range(8))
    if name == "dance":
        return "".join(f'<path d="M{-50} {H*.82-i*34} C{W*.3} {H*.1+i*52} {W*.62} {H*1.05-i*40} {W+50} {H*.2+i*30}" fill="none" stroke="{VOLT if i==5 else CHALK}" stroke-opacity="{.12+i*.07}" stroke-width="{3+i*1.6}"/>' for i in range(11))
    if name == "yoga":
        return (f'<circle cx="{cx}" cy="{H*.46}" r="215" fill="url(#sun)"/><rect x="0" y="{H*.66}" width="{W}" height="{H*.34}" fill="#0a0b0e"/>'
                f'<line x1="0" y1="{H*.66}" x2="{W}" y2="{H*.66}" stroke="{CHALK}" stroke-opacity=".5"/>'
                f'<rect x="{W*.2}" y="{H*.73}" width="{W*.6}" height="86" rx="43" fill="url(#iron)" stroke="url(#edge)" stroke-width="3"/>'
                + "".join(f'<circle cx="{W*.2+43}" cy="{H*.73+43}" r="{k}" fill="none" stroke="{STEEL}"/>' for k in (12,26,40)))
    if name == "youth":
        g = f'<circle cx="{W*.62}" cy="{H*.46}" r="175" fill="url(#ball)"/>'
        g += "".join(f'<path d="M{W*.62-175} {H*.46} Q{W*.62} {H*.46+d} {W*.62+175} {H*.46}" fill="none" stroke="{CHALK}" stroke-opacity=".4" stroke-width="5"/>' for d in (-130,0,130))
        for x in (.2,.36,.8):
            g += f'<path d="M{W*x} {H*.62} l62 170 h-124 z" fill="url(#steel)"/><rect x="{W*x-80}" y="{H*.62+170}" width="160" height="20" fill="#2a2e35"/>'
        return g
    if name == "nutrition":
        g = "".join(f'<circle cx="{r.uniform(W*.28,W*.72)}" cy="{r.uniform(H*.42,H*.53)}" r="{r.uniform(34,66)}" fill="{r.choice(["#4a5230","#6b6f3a","#7a5a36","#394a35","#8b8a6a"])}"/>' for _ in range(34))
        return g + f'<path d="M{W*.18} {H*.52} H{W*.82} C{W*.8} {H*.82} {W*.2} {H*.82} {W*.18} {H*.52}z" fill="url(#iron)" stroke="url(#edge)" stroke-width="4"/>'
    if name == "floor":
        vx, hz = W*.5, H*.56
        g = "".join(f'<line x1="{vx}" y1="{hz}" x2="{vx+i*190}" y2="{H}" stroke="{CHALK}" stroke-opacity=".09" stroke-width="2"/>' for i in range(-10,11))
        for k in range(9): g += f'<line x1="0" y1="{hz+(k/8)**2*(H-hz)}" x2="{W}" y2="{hz+(k/8)**2*(H-hz)}" stroke="{CHALK}" stroke-opacity=".08"/>'
        for x in (.1,.24,.76,.9):
            g += f'<rect x="{W*x}" y="{H*.1}" width="22" height="{H*.62}" fill="url(#iron)" stroke="url(#edge)"/>'
            g += "".join(f'<circle cx="{W*x+11}" cy="{H*.14+j*46}" r="4" fill="#07080a"/>' for j in range(13))
        g += f'<rect x="{W*.1}" y="{H*.1}" width="{W*.14}" height="20" fill="url(#steel)"/><rect x="{W*.76}" y="{H*.1}" width="{W*.14}" height="20" fill="url(#steel)"/>'
        return g + barbell(cx, H*.75, .95)
    if name == "rig":
        g = "".join(f'<rect x="{W*x}" y="{H*.12}" width="30" height="{H}" fill="url(#iron)" stroke="url(#edge)"/>' for x in (.16,.5,.82))
        g += f'<rect x="0" y="{H*.12}" width="{W}" height="26" fill="url(#steel)"/>'
        return g + ring(W*.33, H*.56, 80) + ring(W*.68, H*.62, 80)
    if name == "chalk":
        g = ""
        for _ in range(2600):
            a = r.uniform(0, 2*math.pi); d = abs(r.gauss(0, 200))
            g += f'<circle cx="{cx+math.cos(a)*d*1.3}" cy="{cy+math.sin(a)*d*.8}" r="{r.uniform(.6,5.5)}" fill="{CHALK}" fill-opacity="{max(.04, .6-d/800)}"/>'
        return f'<ellipse cx="{cx}" cy="{cy}" rx="330" ry="220" fill="url(#puff)"/>' + g
    if name == "kettlebells": return kettle(W*.2, H*.67, 105) + kettle(W*.77, H*.65, 125) + kettle(W*.48, H*.62, 165)
    if name == "ropes":
        g = ""
        for k, side in enumerate((-1, 1)):
            pts = " ".join(f"{cx + side*(20+t*W*.36) + math.sin(t*17+k*2.4)*(18+t*80)},{H*.18+t*t*H*.9}" for t in [i/90 for i in range(91)])
            g += f'<polyline points="{pts}" fill="none" stroke="url(#steel)" stroke-width="44" stroke-linecap="round"/><polyline points="{pts}" fill="none" stroke="#07080a" stroke-opacity=".55" stroke-width="44" stroke-dasharray="4 14"/>'
        return g + f'<circle cx="{cx}" cy="{H*.18}" r="56" fill="url(#iron)" stroke="url(#edge)" stroke-width="5"/>'

LIGHT = {"crossfit":"#c9772f","weights":"#5d7fb8","personal":"#40506b","aerobics":"#a4532c","zumba":"#8a3a2a","dance":"#2f5d6b",
         "yoga":"#b98650","youth":"#5a6f35","nutrition":"#4f6a3c","floor":"#b9773a","rig":"#4d6893","chalk":"#5c636e","kettlebells":"#a2602d","ropes":"#3f5f7d",
         "training":"#b06c30","adult":"#47658f","community1":"#a8642c","community2":"#4a6794","community3":"#8d4a32","community4":"#5f7040"}

def svg(name, W, H):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>
<radialGradient id="bg" cx=".68" cy=".22" r=".95"><stop offset="0" stop-color="{LIGHT[name]}"/><stop offset=".45" stop-color="#1c1d22"/><stop offset="1" stop-color="#07080a"/></radialGradient>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eceae4"/><stop offset=".35" stop-color="#8a9099"/><stop offset="1" stop-color="#23262c"/></linearGradient>
<linearGradient id="iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4049"/><stop offset=".5" stop-color="#181a1f"/><stop offset="1" stop-color="#0b0c0f"/></linearGradient>
<linearGradient id="edge" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2efe8" stop-opacity=".85"/><stop offset=".5" stop-color="#8a9099" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<radialGradient id="ball" cx=".68" cy=".28" r=".8"><stop offset="0" stop-color="#b9bcc2"/><stop offset=".3" stop-color="#3b4049"/><stop offset="1" stop-color="#0b0c0f"/></radialGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2e3c6"/><stop offset="1" stop-color="#8c5a2e"/></linearGradient>
<radialGradient id="puff"><stop offset="0" stop-color="#f2efe8" stop-opacity=".5"/><stop offset="1" stop-color="#f2efe8" stop-opacity="0"/></radialGradient>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter>
</defs>
<rect width="{W}" height="{H}" fill="url(#bg)"/>
<path d="M{W*.62} -20 L{W*.86} -20 L{W*.55} {H} L{W*.02} {H} Z" fill="#f2efe8" opacity=".045"/>
{art(name, W, H)}
<rect width="{W}" height="{H}" filter="url(#grain)" opacity=".13" style="mix-blend-mode:overlay"/>
</svg>'''

SIZES = {"floor": (1920, 1200), "rig": (900, 1200), "chalk": (1200, 900), "kettlebells": (1000, 1000), "ropes": (900, 1200),
         "training": (1100, 1300), **{f"community{i}": (1600, 560) for i in range(1, 5)}}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"]); page = b.new_page()
    for name in LIGHT:
        W, H = SIZES.get(name, (900, 1100))
        page.set_viewport_size({"width": W, "height": H})
        page.set_content(f'<body style="margin:0">{svg(name, W, H)}</body>')
        Image.open(io.BytesIO(page.screenshot())).convert("RGB").save(OUT / f"{name}.jpg", quality=84, optimize=True)
    b.close()
