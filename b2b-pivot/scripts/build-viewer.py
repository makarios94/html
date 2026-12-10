"""Builds viewer.html: one self-contained page showing every deliverable, rendered.

Usage (from the b2b-pivot folder):
    pip install markdown pillow
    python3 scripts/build-viewer.py

Run the design and slide exports first so the images are current:
    node scripts/export-designs.js
    node scripts/export-slides.js 01 --png
"""
import base64
import glob
import html
import io
import os
import re

import markdown
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()


def md(rel):
    text = read(rel)
    if text.startswith("# "):  # the viewer shows its own title
        text = text.split("\n", 1)[1]
    lines, out = text.split("\n"), []
    is_item = lambda l: bool(re.match(r"\s*([-*]|\d+\.) ", l))
    for l in lines:
        # Markdown needs a blank line before a list; the source files often skip it.
        if is_item(l) and out and out[-1].strip() and not is_item(out[-1]) and not out[-1].startswith((" ", "|", ">")):
            out.append("")
        l = re.sub(r"^(\s*[-*]) \[ \] ", "\\1 \u2610 ", l)
        l = re.sub(r"^(\s*[-*]) \[x\] ", "\\1 \u2611 ", l)
        out.append(l)
    text = "\n".join(out)
    return markdown.markdown(text, extensions=["tables", "fenced_code", "sane_lists"])


def code(rel, lang=""):
    return f'<pre class="code"><code>{html.escape(read(rel))}</code></pre>'


def img(path, width):
    im = Image.open(path).convert("RGB")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=86, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


def designs():
    out = ['<p class="lead">26 PNGs from 10 concepts. Launch and speaker designs use a placeholder photo. Tap any image to see it full size.</p><div class="gallery">']
    for p in sorted(glob.glob(os.path.join(ROOT, "marketing/designs/png/*.png"))):
        name = os.path.basename(p)[:-4]
        size = Image.open(p).size
        out.append(f'<figure><img loading="lazy" src="{img(p, 900)}" alt="{name}"><figcaption>{name}<br><span>{size[0]} x {size[1]}</span></figcaption></figure>')
    out.append("</div>")
    return "".join(out)


def slides(n):
    files = sorted(glob.glob(os.path.join(ROOT, f"course/session-{n}/png/slide-*.png")))
    out = [f'<p class="lead">{len(files)} slides. In class, present from <code>course/session-{n}/slides.html</code> (arrow keys, F for full screen).</p><div class="slides">']
    for i, p in enumerate(files, 1):
        out.append(f'<figure><img loading="lazy" src="{img(p, 1280)}" alt="Slide {i}"><figcaption>Slide {i}</figcaption></figure>')
    out.append("</div>")
    return "".join(out)


# (group, id, title, html)
SECTIONS = [
    ("Start", "plan", "Build plan and progress", md("BUILD_PLAN.md")),
    ("Phase 1.1 Waitlist", "setup", "Form setup steps", md("waitlist/SETUP.md")),
    ("Phase 1.1 Waitlist", "payment", "Payment process and messages", md("waitlist/PAYMENT_PROCESS.md")),
    ("Phase 1.1 Waitlist", "script", "Form builder script", code("waitlist/create-waitlist-form.gs")),
    ("Phase 1.2 Copy", "copy", "Promotional copy", md("marketing/COPY.md")),
    ("Phase 1.2 Copy", "posts", "Daily posts, 11 to 20 Dec", md("marketing/DAILY_POSTS.md")),
    ("Phase 1.3 Designs", "designs", "All 26 designs", designs()),
    ("Phase 1.3 Designs", "designnotes", "Design notes", md("marketing/designs/README.md")),
    ("Session 1", "s1slides", "Slides", slides("01")),
    ("Session 1", "s1notes", "Speaker notes", md("course/session-01/notes.md")),
    ("Session 1", "s1homework", "Homework", md("course/session-01/homework.md")),
    ("Templates", "t1", "1. Glossary", md("course/templates/01-glossary.md")),
    ("Templates", "t2", "2. Buying committee map", md("course/templates/02-buying-committee-map.md")),
]

nav, body, group = [], [], None
for g, sid, title, content in SECTIONS:
    if g != group:
        nav.append(f'<div class="group">{g}</div>')
        group = g
    nav.append(f'<a href="#{sid}" data-id="{sid}">{title}</a>')
    body.append(f'<section data-id="{sid}"><div class="crumb">{g}</div><h1 class="title">{title}</h1>{content}</section>')

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>The B2B Pivot: everything so far</title>
<style>
:root {{ --navy:#0F1B2D; --navy2:#16263D; --amber:#F2A900; --ink:#1B2433; --muted:#5B6575; --line:#E3E0D8; --bg:#FAF9F6; }}
* {{ box-sizing:border-box; }}
body {{ margin:0; font:16px/1.6 Inter, system-ui, -apple-system, 'Segoe UI', sans-serif; color:var(--ink); background:var(--bg); }}
header {{ background:var(--navy); color:#F5F3EE; padding:14px 20px; display:flex; align-items:center; gap:12px; position:sticky; top:0; z-index:5; }}
header b {{ font-size:17px; }} header b span {{ color:var(--amber); }}
header button {{ margin-left:auto; background:none; border:1px solid #2A3B55; color:#F5F3EE; border-radius:8px; padding:6px 12px; font:inherit; display:none; }}
.wrap {{ display:flex; }}
nav {{ width:260px; flex-shrink:0; border-right:1px solid var(--line); padding:12px 0 40px; height:calc(100vh - 52px); position:sticky; top:52px; overflow:auto; background:#fff; }}
nav .group {{ font-size:11px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); padding:16px 20px 4px; }}
nav a {{ display:block; padding:7px 20px; color:var(--ink); text-decoration:none; border-left:3px solid transparent; }}
nav a.on {{ background:#F3F1EC; border-left-color:var(--amber); font-weight:700; }}
main {{ flex:1; min-width:0; padding:28px 40px 80px; max-width:1100px; }}
section {{ display:none; }} section.on {{ display:block; }}
.crumb {{ font-size:12px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); }}
h1.title {{ font-size:30px; margin:4px 0 20px; }}
section h1:not(.title) {{ font-size:24px; }} h2 {{ font-size:21px; margin-top:32px; }} h3 {{ font-size:17px; margin-top:24px; }}
table {{ border-collapse:collapse; width:100%; margin:12px 0 20px; font-size:14.5px; display:block; overflow-x:auto; }}
th, td {{ border:1px solid var(--line); padding:8px 10px; text-align:left; vertical-align:top; }}
th {{ background:#F3F1EC; }}
blockquote {{ margin:12px 0; padding:12px 18px; background:#fff; border-left:4px solid var(--amber); border-radius:0 8px 8px 0; }}
blockquote p {{ margin:6px 0; }}
code {{ background:#EFEDE7; padding:1px 5px; border-radius:4px; font-size:.92em; }}
pre.code {{ background:var(--navy); color:#E6E9EF; padding:18px; border-radius:10px; overflow:auto; font-size:13px; line-height:1.5; }}
pre.code code {{ background:none; padding:0; }}
hr {{ border:0; border-top:1px solid var(--line); margin:28px 0; }}
.lead {{ color:var(--muted); }}
.gallery {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:18px; }}
.slides {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(420px, 1fr)); gap:18px; }}
figure {{ margin:0; }} figure img {{ width:100%; display:block; border-radius:8px; box-shadow:0 1px 4px rgba(0,0,0,.15); cursor:zoom-in; }}
figcaption {{ font-size:13px; font-weight:600; margin-top:6px; }} figcaption span {{ color:var(--muted); font-weight:400; }}
#zoom {{ position:fixed; inset:0; background:rgba(7,13,23,.92); display:none; align-items:center; justify-content:center; z-index:10; cursor:zoom-out; }}
#zoom img {{ max-width:95vw; max-height:95vh; }}
@media (max-width: 800px) {{
  header button {{ display:block; }}
  nav {{ position:fixed; top:52px; left:0; bottom:0; height:auto; z-index:4; display:none; box-shadow:4px 0 20px rgba(0,0,0,.2); }}
  nav.open {{ display:block; }}
  main {{ padding:20px 16px 60px; }}
  .slides {{ grid-template-columns:1fr; }}
  .gallery {{ grid-template-columns:repeat(2, 1fr); gap:10px; }}
}}
</style></head><body>
<header><b>The <span>B2B</span> Pivot</b><span style="opacity:.7">everything so far</span><button onclick="document.querySelector('nav').classList.toggle('open')">Menu</button></header>
<div class="wrap"><nav>{''.join(nav)}</nav><main>{''.join(body)}</main></div>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
function show() {{
  var id = (location.hash || '#plan').slice(1);
  document.querySelectorAll('section').forEach(function (s) {{ s.classList.toggle('on', s.dataset.id === id); }});
  document.querySelectorAll('nav a').forEach(function (a) {{ a.classList.toggle('on', a.dataset.id === id); }});
  document.querySelector('nav').classList.remove('open');
  scrollTo(0, 0);
}}
addEventListener('hashchange', show); show();
document.addEventListener('click', function (e) {{
  if (e.target.matches('figure img')) {{ var z = document.getElementById('zoom'); z.querySelector('img').src = e.target.src; z.style.display = 'flex'; }}
}});
</script></body></html>"""

out = os.path.join(ROOT, "viewer.html")
with open(out, "w", encoding="utf-8") as f:
    f.write(page)
print(f"Wrote viewer.html ({os.path.getsize(out) / 1e6:.1f} MB), {len(SECTIONS)} sections")
