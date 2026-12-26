"""Builds the optimized images in public/media from the VESTA project sources.
Run: python -I scripts/build_media.py <path to the Vesta project folder>"""
import json, os, sys
from PIL import Image, ImageOps, ImageDraw, ImageFont, ImageFilter

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "media")
os.makedirs(os.path.join(OUT, "spin"), exist_ok=True)

def p(*a): return os.path.join(SRC, *a)
def save(im, name, w=None, q=80):
    im = im.convert("RGB") if im.mode not in ("RGB", "RGBA") else im
    if w and im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    path = os.path.join(OUT, name)
    im.save(path, "WEBP", quality=q, method=6)
    print(f"{name:32s} {im.size} {os.path.getsize(path)//1024} KB")

# logo and icons
logo = Image.open(p("Logo.png")).convert("RGBA")
save(logo, "logo.webp", 384, 88)
for s, n in ((32, "favicon-32.png"), (180, "apple-touch-icon.png"), (512, "icon-512.png")):
    logo.resize((s, s), Image.LANCZOS).save(os.path.join(OUT, "..", n), optimize=True)

# renders
R = p("CAD", "renders")
save(Image.open(os.path.join(R, "hero.png")), "hero.webp", 1920, 82)
save(Image.open(os.path.join(R, "hero-dark.png")), "hero-dark.webp", 1920, 80)
save(Image.open(os.path.join(R, "explode-f180.png")), "exploded.webp", 1920, 82)

# 360 spin: every 2nd frame, two sizes
frames = sorted(os.listdir(os.path.join(R, "turntable_frames")))[::2]
tot = 0
for i, f in enumerate(frames):
    im = Image.open(os.path.join(R, "turntable_frames", f)).convert("RGB")
    for w, sub in ((1440, "lg"), (800, "sm")):
        os.makedirs(os.path.join(OUT, "spin", sub), exist_ok=True)
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        fp = os.path.join(OUT, "spin", sub, f"{i:03d}.webp")
        r.save(fp, "WEBP", quality=72 if sub == "lg" else 68, method=6)
        tot += os.path.getsize(fp)
print("spin frames", len(frames), tot // 1024, "KB total")

# hotspot positions (normalised) for the exploded view
d = json.load(open(os.path.join(R, "explode-f180.json")))
keys = ["temple_L/main_pcb", "temple_R/power_pcb", "front/camera", "temple_L/sos_button",
        "temple_R/battery", "temple_L/speaker", "temple_L/lra", "front/fpc_link", "temple_R/btn_power", "front/lens_L"]
json.dump({k: [round(d[k][0] / 1920, 4), round(d[k][1] / 1080, 4)] for k in keys},
          open(os.path.join(os.path.dirname(__file__), "..", "src", "data", "hotspots.json"), "w"), indent=1)

# PCB renders from KiCad
for b in ("main", "power"):
    for side in ("top", "bottom"):
        im = Image.open(p("hardware", f"vesta-{b}", f"vesta-{b}-{side}.png")).convert("RGBA")
        bb = im.getbbox()
        bg = Image.new("RGBA", im.size, (0, 0, 0, 0))
        save(im.crop(bb) if bb else im, f"pcb-{b}-{side}.webp", 1800, 86)

# bench photos and app
b = sorted(os.listdir(p("Bench Setup")))
a = ImageOps.exif_transpose(Image.open(p("Bench Setup", b[0])))
save(a.crop((0, 0, 1200, 1100)), "bench-closeup.webp", 1100, 80)
c = ImageOps.exif_transpose(Image.open(p("Bench Setup", b[2])))
save(c.crop((520, 0, 1599, 899)), "bench-night.webp", 1300, 80)
app = ImageOps.exif_transpose(Image.open(p("App", "home.jpeg")))
save(app.crop((0, 70, app.width, app.height - 95)), "app-home.webp", 600, 84)

# team photos (from the existing site)
SITE = os.path.join(os.path.dirname(__file__), "..", "public")
for src, n in (("nancy.jpeg", "team-nancy.webp"), ("pathan_gulamgaush.jpg", "team-gulamgaush.webp")):
    im = ImageOps.exif_transpose(Image.open(os.path.join(SITE, src)))
    save(ImageOps.fit(im, (720, 880), centering=(0.5, 0.35)), n, 720, 82)
