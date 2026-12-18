import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5173;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".jsx": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json; charset=utf-8",
};

function buildRunnerHtml() {
  const dataJs = fs
    .readFileSync(path.join(__dirname, "src", "data.js"), "utf8")
    .replace("export const GEBETA_DATA =", "window.GEBETA_DATA =");
  const appJsx = fs
    .readFileSync(path.join(__dirname, "src", "App.jsx"), "utf8")
    .replace(/import\s+React,\s*\{([^}]+)\}\s+from\s+"react";/, "const {$1} = React;")
    .replace(/import\s+\{\s*GEBETA_DATA\s*\}\s+from\s+"\.\/data";/, "const GEBETA_DATA = window.GEBETA_DATA;")
    .replace("export default function App()", "function App()");

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>#GEBETA — React Architecture, UML & SRS Explorer</title>
  <link rel="stylesheet" href="/src/index.css" />
  <script src="/vendor/react.production.min.js"></script>
  <script src="/vendor/react-dom.production.min.js"></script>
  <script src="/vendor/babel.min.js"></script>
</head>
<body>
  <div id="root"></div>
  <script>${dataJs}</script>
  <script type="text/babel" data-presets="react">
    ${appJsx}
    const root = ReactDOM.createRoot(document.getElementById("root"));
    root.render(<App />);
  </script>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  if (urlPath === "/" || urlPath === "/index.html") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(buildRunnerHtml());
    return;
  }

  const rel = urlPath.replace(/^\/+/, "");
  const candidates = [
    path.join(__dirname, "public", rel),
    path.join(__dirname, rel),
  ];
  for (const filePath of candidates) {
    if (filePath.startsWith(__dirname) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
      return;
    }
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not Found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`#GEBETA React Explorer running at http://127.0.0.1:${PORT}`);
});
