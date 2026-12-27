#!/usr/bin/env python3
"""Sinh nội dung SEO từ data/profile.json + data/posts.json.

- Chèn thẻ meta, Open Graph, JSON-LD (Person + công bố) vào index.html
- Chèn sẵn nội dung tĩnh (tên, giới thiệu, danh sách công bố) để Google đọc được ngay
- Tạo sitemap.xml và robots.txt
Được gọi tự động bởi update.sh.
"""
import json, re, html, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://nsituan.github.io"
p = json.loads((ROOT / "data/profile.json").read_text(encoding="utf-8"))
posts = json.loads((ROOT / "data/posts.json").read_text(encoding="utf-8"))
e = lambda s: html.escape(str(s or ""), quote=True)

title = f'{p["name"]} — {p["title"]}'
desc = p.get("tagline", "")
pubs = sorted(p.get("publications", []), key=lambda x: -(x.get("year") or 0))

ld = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": p["name"],
    "alternateName": ["Si-Tuan Nguyen", "Nguyen Si Tuan", "Tuan Nguyen Si"],
    "jobTitle": p["title"],
    "description": desc,
    "url": SITE + "/",
    "image": p.get("avatar"),
    "affiliation": [{"@type": "Organization", "name": a} for a in p.get("affiliations", [])],
    "knowsAbout": p.get("skills", []),
    "sameAs": [s["url"] for s in p.get("socials", [])],
}
if p.get("email"):
    ld["email"] = "mailto:" + p["email"]
works = [
    {"@type": "ScholarlyArticle", "headline": x["title"], "datePublished": str(x.get("year", "")),
     "isPartOf": x.get("venue", ""), "url": x.get("url", ""), "author": {"@type": "Person", "name": p["name"]}}
    for x in pubs
]
graph = {"@context": "https://schema.org", "@graph": [ld] + [{k: v for k, v in w.items()} for w in works]}
for w in graph["@graph"][1:]:
    w.pop("@context", None)
ld.pop("@context")

head = f"""<!-- SEO:START (tự sinh bởi tools/seo.py — không sửa tay) -->
  <title>{e(title)}</title>
  <meta name="description" content="{e(desc)}" />
  <meta name="author" content="{e(p["name"])}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="{SITE}/" />
  <meta property="og:type" content="profile" />
  <meta property="og:title" content="{e(title)}" />
  <meta property="og:description" content="{e(desc)}" />
  <meta property="og:url" content="{SITE}/" />
  <meta property="og:image" content="{e(p.get("avatar"))}" />
  <meta property="og:locale" content="vi_VN" />
  <meta name="twitter:card" content="summary" />
  <script type="application/ld+json">{json.dumps(graph, ensure_ascii=False)}</script>
  <!-- SEO:END -->"""

def li(x):
    t = f'<a class="ptitle" href="{e(x["url"])}">{e(x["title"])}</a>' if x.get("url") else f'<span class="ptitle">{e(x["title"])}</span>'
    return (f'<li><span class="year">{e(x.get("year"))}</span><div>{t}'
            f'<div class="authors">{e(x.get("authors"))}</div><div class="venue">{e(x.get("venue"))}</div></div></li>')

static = {
    "name": e(p["name"]),
    "title": e(p["title"]),
    "tagline": e(desc),
    "about-text": "".join(f"<p>{e(t)}</p>" for t in p.get("about", [])),
    "pub-list": "".join(li(x) for x in pubs),
}

idx = ROOT / "index.html"
s = idx.read_text(encoding="utf-8")
s = re.sub(r"<!-- SEO:START.*?SEO:END -->|<title>.*?</title>\s*<meta name=\"description\"[^>]*/>", lambda _: head, s, count=1, flags=re.S)
for id_, content in static.items():
    s = re.sub(rf'(<(\w+)[^>]*\bid="{id_}"[^>]*>).*?(</\2>)', lambda m: m.group(1) + content + m.group(3), s, count=1, flags=re.S)
idx.write_text(s, encoding="utf-8")

today = datetime.date.today().isoformat()
urls = [(SITE + "/", p.get("updated", today))] + [
    (f"{SITE}/post.html?slug={x['slug']}", x.get("date", today)) for x in posts
]
(ROOT / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{html.escape(u)}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls)
    + "</urlset>\n", encoding="utf-8")
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8")
print(f"SEO: {len(pubs)} công bố, {len(urls)} URL trong sitemap")
