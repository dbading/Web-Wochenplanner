import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const pages = new Map([
  ["/index.html", "text/html"],
  ["/wochenuebersicht.html", "text/html"],
  ["/styles.css", "text/css"],
  ["/script.js", "text/javascript"],
]);

// Nur die lokale CSS-Antwort ergänzen. Die App exportiert das HTML des Dokuments.
const preview = `
body::before {
  content: "Lokale Vorschau · GitHub gesperrt · Änderungen nur im Tab";
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 9999;
  background: #19394b; color: white; text-align: center;
  font: 13px/1.6 system-ui; pointer-events: none;
}
#github-einstellungen, #github-speichern, #github-neuladen, #github-trennen {
  display: none !important;
}`;

export async function serve(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Security-Policy", "connect-src 'none'; frame-ancestors 'none'");
  if (req.headers.host !== "127.0.0.1:5173") return res.writeHead(403).end();
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();

  const path = req.url.split("?")[0];
  const file = path === "/" ? "/index.html" : path;
  if (!pages.has(file)) return res.writeHead(404).end();
  try {
    let body = await readFile(new URL(".." + file, import.meta.url), "utf8");
    if (file === "/styles.css") body += preview;
    res.setHeader("Content-Type", pages.get(file) + "; charset=utf-8");
    return res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    return res.writeHead(500).end("Datei konnte nicht geladen werden.");
  }
}

if (import.meta.main) {
  const server = createServer(serve);
  server.on("error", (error) => {
    console.error("Vorschau konnte nicht starten:", error.message);
    process.exitCode = 1;
  });
  server.listen(5173, "127.0.0.1", () => console.log("Vorschau auf http://127.0.0.1:5173"));
}
