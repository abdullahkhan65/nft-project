"""Turn raw character art into VERDICT mugshots.
Usage: python scripts/mugshot.py art-source web   (needs: pip install "rembg[cpu]")
Reads every image in art-source/ (named <id>.png/.jpg/.webp) and writes
web/public/art/<id>.webp and web/src/assets/og-art/<id>.jpg."""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
from rembg import remove, new_session
src, out = sys.argv[1], sys.argv[2]
sess = new_session("isnet-general-use")
S = 1024
font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Courier New Bold.ttf", 30)
for f in sorted(os.listdir(src)):
    if not f.lower().endswith((".webp", ".png", ".jpg", ".jpeg")): continue
    name = os.path.splitext(f)[0]
    im = Image.open(os.path.join(src, f)).convert("RGB").resize((S, S))
    cut = remove(im, session=sess)  # RGBA
    # wall: warm grey with flash falloff
    yy, xx = np.mgrid[0:S, 0:S]
    d = np.sqrt(((xx - S*0.5)/S)**2 + ((yy - S*0.38)/S)**2)
    wall = (206 - d*120).clip(60, 255)
    wall = np.stack([wall, wall*0.985, wall*0.96], -1).astype(np.uint8)
    bg = Image.fromarray(wall)
    dr = ImageDraw.Draw(bg)
    # height chart: line every 64px, labels on the left/right
    for i, y in enumerate(range(S - 40, 0, -64)):
        major = i % 2 == 0
        dr.line([(0, y), (S, y)], fill=(40, 40, 40), width=3 if major else 1)
        if major:
            lab = f"{4 + i//2}'0\""
            dr.text((18, y - 36), lab, font=font, fill=(30, 30, 30))
            dr.text((S - 110, y - 36), lab, font=font, fill=(30, 30, 30))
    # figure: grayscale, contrasty, slight lift
    a = cut.split()[3]
    fig = ImageOps.autocontrast(ImageOps.grayscale(cut.convert("RGB")), cutoff=1)
    fig = Image.merge("RGB", [fig, fig, fig])
    # soft shadow on wall (flash from camera, shadow offset right)
    sh = Image.new("L", (S, S), 0); sh.paste(a.point(lambda v: v*0.55), (22, 10))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    bg = Image.composite(Image.new("RGB", (S, S), (25, 25, 25)), bg, sh)
    bg = ImageOps.grayscale(bg).convert("RGB")
    bg.paste(fig, (0, 0), a)
    arr = np.asarray(bg).astype(np.float32)
    # vignette + grain + slight warm print tone
    v = 1 - (d**2) * 0.9
    arr *= v[..., None].clip(0.35, 1)
    rng = np.random.default_rng(7)
    arr += rng.normal(0, 11, (S, S, 1))
    arr = arr.clip(0, 255)
    tone = np.array([1.0, 0.975, 0.93])
    arr = (arr * tone).clip(0, 255).astype(np.uint8)
    res = Image.fromarray(arr).filter(ImageFilter.GaussianBlur(0.4))
    res.save(os.path.join(out, "public/art", name + ".webp"), quality=86)
    res.resize((630, 630), Image.LANCZOS).save(os.path.join(out, "src/assets/og-art", name + ".jpg"), quality=86)
    print("done", f)
