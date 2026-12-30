/**
 * Entry point production untuk cPanel Node.js Selector (ES Modules).
 * Menjalankan backend Express dan menyajikan hasil build frontend dari folder /dist.
 */
import dotenv from "dotenv";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApiRouter } from "./server/api.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "64kb" }));

// Endpoint API backend
app.use("/api", createApiRouter());

// Penyajian file statis hasil build Vite (mendukung /dist atau /client/dist)
const primaryDist = path.resolve(__dirname, "dist");
const altDist = path.resolve(__dirname, "client", "dist");
const staticDir = fs.existsSync(primaryDist) ? primaryDist : fs.existsSync(altDist) ? altDist : null;

if (staticDir) {
  app.use(
    express.static(staticDir, {
      maxAge: "7d",
      index: false,
    })
  );

  // SPA fallback kompatibel dengan Express 4 agar refresh route frontend tidak 404
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return next();
    }
    return res.sendFile(path.join(staticDir, "index.html"));
  });
} else {
  app.get("*", (_req, res) => {
    res
      .status(503)
      .send("Hasil build frontend belum ditemukan. Jalankan perintah 'npm run build' terlebih dahulu.");
  });
}

// Penanganan error terpusat
app.use((err, _req, res, _next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Format data JSON tidak valid." });
  }
  return res.status(500).json({ error: "Terjadi kesalahan internal pada server." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server produksi berjalan pada port ${PORT}`);
});
