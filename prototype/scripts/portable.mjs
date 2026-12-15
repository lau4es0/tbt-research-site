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
// Use the same server-rendered article as /methods/ when the prototype is opened offline.
const article = readFileSync("dist/methods/index.html", "utf8").match(
  /<section id="methods"[^>]*>[\s\S]*?<\/section>/,
)?.[0];
if (!article) throw Error("Methods chapter is missing");
page = page
  .replace('href="/methods/"', 'href="#methods"')
  .replace(
    '<main id="main">',
    () =>
      '<main id="main" class="portable">' +
      article.replaceAll('href="/#', 'href="#'),
  );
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
