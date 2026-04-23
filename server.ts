import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;
  const REMOTE_API = "https://hng-stage-2-beta-murex.vercel.app/api";

  app.use(express.json());

  // Proxy API routes to bypass CORS
  app.all("/api-proxy/*", async (req, res) => {
    const targetPath = req.params[0];
    const query = new URLSearchParams(req.query as any).toString();
    
    // Ensure we don't have double slashes if targetPath starts with /
    const cleanTargetPath = targetPath.startsWith('/') ? targetPath.slice(1) : targetPath;
    const url = `${REMOTE_API}/${cleanTargetPath}${query ? "?" + query : ""}`;

    console.log(`[PROXY] ${req.method} ${url}`);

    try {
      const fetchOptions: RequestInit = {
        method: req.method,
        headers: {
          "Accept": "application/json"
        }
      };

      if (["POST", "PUT", "PATCH"].includes(req.method)) {
        fetchOptions.headers = {
          ...fetchOptions.headers,
          "Content-Type": "application/json"
        };
        fetchOptions.body = JSON.stringify(req.body);
      }

      const response = await fetch(url, fetchOptions);

      if (!response.ok) {
        console.error(`[PROXY ERROR] ${url} returned ${response.status}`);
      }

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error(`[PROXY CRITICAL] error for ${url}:`, error);
      res.status(500).json({ error: "Proxy failed", details: error instanceof Error ? error.message : String(error) });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
