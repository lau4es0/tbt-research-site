import { Buffer } from "node:buffer";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { extname } from "node:path";
// Keep the same Astro island hydration and shared React runtime in the single-file edition.
const types = {
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".mp4": "video/mp4",
  ".js": "text/javascript",
  ".buf": "application/octet-stream",
};
const uri = (bytes, kind) =>
  "data:" + kind + ";base64," + Buffer.from(bytes).toString("base64");
function embed(file) {
  const ext = extname(file);
  const src = readFileSync("dist" + file);
  if (ext === ".js") {
    const code = src
      .toString("utf8")
      .replace(
        /(["'])\.\/([\w.\-]+\.js)\1/g,
        (_, q, name) => q + embed("/assets/" + name) + q,
      );
    return uri(code, types[ext]);
  }
  return uri(src, types[ext]);
}
let page = readFileSync("dist/index.html", "utf8");
// Embed both linear reading pages. Their chapter IDs are unique across the site.
function readingPage(id) {
  const html = readFileSync("dist/" + id + "/index.html", "utf8");
  const section = html.match(/<section id="(?:research|methods)"[^>]*>[\s\S]*?<\/section>/)?.[0];
  if (!section || !section.startsWith('<section id="' + id + '"'))
    throw Error("Missing reading page " + id);
  return section;
}
const articles = ["research", "methods"].map(readingPage).join("");
page = page.replace('<main id="main">', () => '<main id="main" class="portable">' + articles)
  .replace(/href="\/(research|methods)\/(?:#([\w-]+))?"/g,
    (_, name, chapter) => 'href="#' + (chapter || name) + '"')
  .replaceAll('href="/#', 'href="#');
// Reuse the rendered captions. Insert the language controls before navigation.js runs.
const galleryPage = readFileSync("dist/gallery/index.html", "utf8");
const exhibition = galleryPage
  .match(/<main id="gallery"[^>]*>[\s\S]*?<\/main>/)?.[0];
if (!exhibition) throw Error("Gallery is missing");
const css = readFileSync("src/styles/gallery.css", "utf8");
const viewer = readFileSync("src/lib/gallery.js", "utf8");
page = page
  .replaceAll('href="/gallery/"', 'href="#gallery"')
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace("</main>", () => "</main>" + exhibition.replaceAll('href="/#', 'href="#'))
  .replace("</body>", () => "<script>" + viewer + "</script></body>");
page = page.replace(
  /(url\(["']?|(?:src|component-url|renderer-url)=["'])(\/(?:art|fonts|img|assets)\/[a-z0-9_.-]+)/gi,
  (_, start, path) => start + embed(path),
);
const buffers = Object.fromEntries(
  ["fold", "contact", "keap"].map((id) => [id, embed("/art/" + id + ".buf")]),
);
const lic = ["albert-sans", "newsreader"]
  .map((name) => readFileSync("dist/fonts/" + name + "-OFL.txt", "utf8"))
  .join("\n");
page = page
  .replace(
    '<div id="engine"',
    "<script>window.TBTAssets=" +
      JSON.stringify(buffers) +
      '</script><div id="engine"',
  )
  .replace("</html>", "<!--\n" + lic + "\n--></html>");
mkdirSync("portable", { recursive: true });
writeFileSync("portable/TBT.html", page);

// Refresh the lightweight gallery preview shipped with the source archive.
const preview = galleryPage
  .replaceAll('src="/art/', 'src="public/art/')
  .replace(/url\((["']?)\/fonts\//g, 'url($1public/fonts/')
  .replace(/<a class="gallery-back"[^>]*>[\s\S]*?<\/a>/, '<div class="gallery-back"><b>TBT</b></div>');
writeFileSync("Galeri.html", preview);

// A source-archive preview for the two long reads. Both are visible in this
// edition so their anchors also work on file://, without a server or build.
const displayFonts = readFileSync("src/styles/main.css", "utf8")
  .split(":root {")[0].replaceAll('"/fonts/', '"public/fonts/');
const readingPreview = articles
  .replaceAll('src="/art/', 'src="public/art/')
  .replace(/<a class="text-button" href="\/#(?:top|in-vitro|in-silico|microglia)">[\s\S]*?<\/a>/g, "")
  .replace(/href="\/(research|methods)\/(?:#([\w-]+))?"/g, (_, name, chapter) =>
    'href="#' + (chapter || name) + '"');
writeFileSync("Akis.html", `<!doctype html>
<html lang="tr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="TBT Research Group"><meta name="robots" content="noindex">
<title>TBT Research Group</title>
<link rel="stylesheet" href="src/styles/main.css">
<style>${displayFonts}
.reading-end { justify-content: flex-end; }
.reading-end a:first-child .arrow { transform: none; }
.topline .language { margin-left: auto; }
</style></head>
<body id="top">
<header class="topline span"><a class="brand" href="#top"><b>TBT</b><span>Research<br>Group</span></a>
<div class="language"><button data-lang="tr" aria-label="Türkçe" aria-pressed="true">TR</button><i></i><button data-lang="en" aria-label="English" aria-pressed="false">EN</button></div></header>
<main>${readingPreview}</main>
<script>window.pairs={lead:["TBT Research Group","TBT Research Group"]}</script>
<script src="src/lib/navigation.js"></script></body></html>`);
