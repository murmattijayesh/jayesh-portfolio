// Zero-dependency local dev server for the portfolio.
//   node server.js            -> http://localhost:5173
//
// - Serves static files with HTTP Range support (browsers need it to seek inside <video>).
// - Accepts POST /__bake/<clip>/<file> so tools/bake.html can write extracted
//   frames into assets/frames/<clip>/ without needing ffmpeg. Bound to 127.0.0.1 only.

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const FRAMES_DIR = path.join(ROOT, "assets", "frames");
const PORT = Number(process.env.PORT) || 5173;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
};

function safeJoin(base, rel) {
  const p = path.normalize(path.join(base, rel));
  return p.startsWith(base) ? p : null;
}

function handleBake(req, res, urlPath) {
  // /__bake/<clip>/<file>   clip: [a-z0-9-]+, file: NNNN.webp|NNNN.jpg|manifest.json
  const m = urlPath.match(/^\/__bake\/([a-z0-9-]+)\/(\d{4}\.(?:webp|jpg)|manifest\.json)$/);
  if (!m) { res.writeHead(400); return res.end("bad bake path"); }
  const dir = path.join(FRAMES_DIR, m[1]);
  fs.mkdirSync(dir, { recursive: true });
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    fs.writeFile(path.join(dir, m[2]), Buffer.concat(chunks), (err) => {
      res.writeHead(err ? 500 : 204);
      res.end(err ? String(err) : undefined);
    });
  });
}

function serveFile(req, res, file) {
  fs.stat(file, (err, st) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    if (st.isDirectory()) return serveFile(req, res, path.join(file, "index.html"));

    const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
    const headers = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "no-cache" };
    const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);

    if (range) {
      let start = range[1] === "" ? st.size - Number(range[2]) : Number(range[1]);
      let end = range[1] !== "" && range[2] !== "" ? Number(range[2]) : st.size - 1;
      end = Math.min(end, st.size - 1);
      if (start > end || start < 0) {
        res.writeHead(416, { "Content-Range": `bytes */${st.size}` });
        return res.end();
      }
      res.writeHead(206, { ...headers, "Content-Range": `bytes ${start}-${end}/${st.size}`, "Content-Length": end - start + 1 });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }

    res.writeHead(200, { ...headers, "Content-Length": st.size });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (req.method === "POST" && urlPath.startsWith("/__bake/")) return handleBake(req, res, urlPath);
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
    const file = safeJoin(ROOT, urlPath);
    if (!file) { res.writeHead(403); return res.end(); }
    serveFile(req, res, file);
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Portfolio running at http://localhost:${PORT}`));
