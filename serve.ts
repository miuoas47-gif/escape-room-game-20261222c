// serve.ts — tiny static server for playing the glasshouse locally.
// Usage: node serve.ts [port]   (then open the printed address)

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameRoot = join(dirname(fileURLToPath(import.meta.url)), "game");
const port = Number(process.argv[2] || 8080);
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml"
};

const server = createServer(async (request, response) => {
  const urlPath = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname);
  const relative = normalize(urlPath === "/" ? "index.html" : urlPath.slice(1));
  if (relative.startsWith("..")) { response.writeHead(403).end("forbidden"); return; }
  try {
    const body = await readFile(join(gameRoot, relative));
    response.writeHead(200, { "Content-Type": MIME_TYPES[extname(relative)] || "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404).end("not found");
  }
});

server.listen(port, () => console.log("The Glasshouse at Midnight: http://localhost:" + port));
