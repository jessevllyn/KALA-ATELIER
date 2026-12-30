import express from "express";
import { GoogleGenAI } from "@google/genai";
import { APP_CONFIG, formatRupiah } from "../shared/appConfig.js";

const DEFAULT_MODEL = "gemini-helium";
const MAX_MESSAGE_LENGTH = 600;
const MAX_HISTORY_TURNS = 6;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const rateLimitStore = new Map();

function sanitizeText(value, maxLen = MAX_MESSAGE_LENGTH) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function aiRateLimiter(req, res, next) {
  const now = Date.now();
  const ip = getClientIp(req);
  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    res.setHeader("Retry-After", String(retryAfterSeconds));
    return res.status(429).json({
      error: `Terlalu banyak permintaan ke Konsultan Gaya. Silakan coba kembali dalam ${retryAfterSeconds} detik.`,
      retryAfterSeconds,
    });
  }

  entry.count += 1;
  return next();
}

function getTotalStock(product) {
  if (!Array.isArray(product.variants)) return 0;
  return product.variants.reduce((sum, v) => sum + Math.max(0, Number(v.stock) || 0), 0);
}

function buildCatalogSummary() {
  return APP_CONFIG.products.map((p) => {
    const availableVariants = p.variants
      .filter((v) => v.stock > 0)
      .map((v) => `${v.color}/${v.size} (${v.stock})`)
      .join(", ");

    const outOfStockVariants = p.variants
      .filter((v) => v.stock === 0)
      .map((v) => `${v.color}/${v.size}`)
      .join(", ");

    return [
      `- ID: ${p.id} | SKU: ${p.sku} | Nama: ${p.name}`,
      `  Kategori: ${p.category} | Label: ${p.label || "-"}`,
      `  Harga: ${formatRupiah(p.price)}${p.compareAtPrice ? ` (harga sebelumnya ${formatRupiah(p.compareAtPrice)})` : ""}`,
      `  Bahan: ${p.material}`,
      `  Perawatan: ${p.care}`,
      `  Deskripsi: ${p.description}`,
      `  Stok Tersedia (warna/ukuran/jumlah): ${availableVariants || "Kosong"}`,
      `  Habis: ${outOfStockVariants || "Tidak ada"}`,
    ].join("\n");
  }).join("\n\n");
}

function buildSystemInstruction() {
  const topsGuide = APP_CONFIG.sizeGuide.tops.rows
    .map((row) => row.join(" | "))
    .join("\n");
  const bottomsGuide = APP_CONFIG.sizeGuide.bottoms.rows
    .map((row) => row.join(" | "))
    .join("\n");
  const faqSummary = APP_CONFIG.faq
    .map((item) => `Q: ${item.question}\nA: ${item.answer}`)
    .join("\n");

  return `Anda adalah Konsultan Gaya resmi untuk ${APP_CONFIG.brandName} (${APP_CONFIG.businessType}).
Deskripsi toko: ${APP_CONFIG.description}
Kategori tersedia: ${APP_CONFIG.categories.join(", ")}
Kontak WhatsApp: ${APP_CONFIG.contact.whatsappDisplay}
Email: ${APP_CONFIG.contact.email}
Alamat: ${APP_CONFIG.contact.address} (${APP_CONFIG.contact.operatingHours})
Pengiriman: ${APP_CONFIG.shipping.information}

KATALOG PRODUK RESMI (satu-satunya sumber kebenaran):
${buildCatalogSummary()}

PANDUAN UKURAN ATASAN / OUTERWEAR (${APP_CONFIG.sizeGuide.tops.columns.join(" | ")}):
${topsGuide}

PANDUAN UKURAN CELANA (${APP_CONFIG.sizeGuide.bottoms.columns.join(" | ")}):
${bottomsGuide}

Catatan ukuran: ${APP_CONFIG.sizeGuide.note}

FAQ TOKO:
${faqSummary}

ATURAN WAJIB:
1. Gunakan Bahasa Indonesia yang natural, sopan, hangat, dan ringkas (maksimal 3-5 kalimat atau poin singkat).
2. Rekomendasikan produk HANYA dari katalog resmi di atas. JANGAN mengarang produk, harga, warna, ukuran, stok, atau diskon.
3. Hanya cantumkan ID produk yang benar-benar ada di katalog resmi dalam field "recommendedProductIds" (maksimal 3 produk paling relevan).
4. Jika informasi tidak tersedia di katalog atau pelanggan menanyakan stok pasti real-time/ongkos kirim/retur khusus, arahkan mereka menghubungi admin melalui WhatsApp ${APP_CONFIG.contact.whatsappDisplay}.
5. Jangan pernah mengklaim bahwa pesanan sudah dibayar atau stok telah terkunci.
6. Berikan saran padu padan yang praktis tanpa memaksa pembeli.`;
}

function extractGeminiErrorMessage(err) {
  const status = Number(err?.status || err?.statusCode || 500);
  const raw = String(err?.message || "");

  if (status === 401 || status === 403 || raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED")) {
    return {
      status: 502,
      message: "Konfigurasi kunci API Gemini belum valid atau tidak memiliki izin akses. Periksa pengaturan server.",
    };
  }
  if (status === 429 || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Kuota layanan AI sedang penuh. Silakan tunggu beberapa saat lalu coba lagi.",
    };
  }
  if (status === 404 || raw.includes("NOT_FOUND")) {
    return {
      status: 502,
      message: "Model AI yang dikonfigurasi tidak ditemukan. Periksa variabel GEMINI_MODEL pada server.",
    };
  }
  return {
    status: 502,
    message: "Konsultan Gaya sementara belum dapat merespons. Silakan coba lagi atau hubungi admin melalui WhatsApp.",
  };
}

async function callWithRetry(fn, retries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = Number(err?.status || err?.statusCode || 0);
      const isRetryable = status === 503 || status === 500;
      if (!isRetryable || attempt === retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
    }
  }
  throw lastError;
}

export function createApiRouter() {
  const router = express.Router();

  // Security headers for API responses
  router.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  // Optional strict CORS allowlist (same-origin by default)
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  if (allowedOrigins.length > 0) {
    router.use((req, res, next) => {
      const origin = req.headers.origin;
      if (origin && allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      }
      if (req.method === "OPTIONS") {
        return res.status(204).end();
      }
      next();
    });
  }

  router.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      brand: APP_CONFIG.brandName,
      timestamp: new Date().toISOString(),
      productCount: APP_CONFIG.products.length,
    });
  });

  router.get("/config", (_req, res) => {
    res.json({
      brandName: APP_CONFIG.brandName,
      businessType: APP_CONFIG.businessType,
      tagline: APP_CONFIG.tagline,
      categories: APP_CONFIG.categories,
      contact: {
        whatsappDisplay: APP_CONFIG.contact.whatsappDisplay,
        email: APP_CONFIG.contact.email,
        address: APP_CONFIG.contact.address,
        operatingHours: APP_CONFIG.contact.operatingHours,
        instagram: APP_CONFIG.contact.instagram,
      },
      shipping: APP_CONFIG.shipping,
    });
  });

  router.get("/products", (req, res) => {
    const category = sanitizeText(req.query.category, 60);
    const search = sanitizeText(req.query.search, 80).toLowerCase();
    const inStockOnly = req.query.inStock === "true";
    const sort = sanitizeText(req.query.sort, 30);
    const minPrice = Number(req.query.minPrice);
    const maxPrice = Number(req.query.maxPrice);

    let result = APP_CONFIG.products.map((p) => ({
      ...p,
      totalStock: getTotalStock(p),
    }));

    if (category && category !== "Semua") {
      result = result.filter(
        (p) => p.category === category || (Array.isArray(p.collections) && p.collections.includes(category))
      );
    }

    if (search) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.material.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }

    if (inStockOnly) {
      result = result.filter((p) => p.totalStock > 0);
    }

    if (Number.isFinite(minPrice) && minPrice >= 0) {
      result = result.filter((p) => p.price >= minPrice);
    }

    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      result = result.filter((p) => p.price <= maxPrice);
    }

    switch (sort) {
      case "price_asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        result.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        break;
      case "popular":
        result.sort((a, b) => b.popularity - a.popularity);
        break;
      default:
        break;
    }

    res.json({
      total: result.length,
      products: result,
    });
  });

  router.get("/products/:id", (req, res) => {
    const id = sanitizeText(req.params.id, 60);
    const product = APP_CONFIG.products.find((p) => p.id === id);

    if (!product) {
      return res.status(404).json({
        error: "Produk tidak ditemukan.",
      });
    }

    return res.json({
      ...product,
      totalStock: getTotalStock(product),
    });
  });

  router.post("/recommendation", aiRateLimiter, async (req, res) => {
    const message = sanitizeText(req.body?.message, MAX_MESSAGE_LENGTH);
    if (!message) {
      return res.status(400).json({
        error: "Pertanyaan tidak boleh kosong.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return res.status(503).json({
        error: "Layanan Konsultan Gaya AI belum diaktifkan pada server ini. Silakan hubungi admin melalui WhatsApp untuk rekomendasi ukuran dan produk.",
      });
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-MAX_HISTORY_TURNS) : [];
    const safeHistory = rawHistory
      .map((item) => {
        const role = item?.role === "assistant" ? "assistant" : "user";
        const text = sanitizeText(item?.text, MAX_MESSAGE_LENGTH);
        return text ? { role, text } : null;
      })
      .filter(Boolean);

    const historyContext =
      safeHistory.length > 0
        ? `Riwayat percakapan sebelumnya:\n${safeHistory
            .map((h) => `${h.role === "assistant" ? "Konsultan" : "Pelanggan"}: ${h.text}`)
            .join("\n")}\n\n`
        : "";

    const promptInput = `${historyContext}Pertanyaan pelanggan saat ini:\n${message}`;
    const modelName = sanitizeText(process.env.GEMINI_MODEL || DEFAULT_MODEL, 80) || DEFAULT_MODEL;

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    try {
      const interaction = await callWithRetry(
        () =>
          ai.interactions.create({
            model: modelName,
            input: promptInput,
            system_instruction: buildSystemInstruction(),
            store: false,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: {
                type: "object",
                properties: {
                  reply: {
                    type: "string",
                    description: "Jawaban konsultan gaya dalam Bahasa Indonesia yang ramah, ringkas, dan akurat.",
                  },
                  recommendedProductIds: {
                    type: "array",
                    items: { type: "string" },
                    description: "Daftar ID produk dari katalog resmi yang paling relevan (maksimal 3).",
                  },
                },
                required: ["reply", "recommendedProductIds"],
              },
            },
          }),
        1
      );

      const rawOutput = interaction.output_text?.trim() || "";
      let parsedReply = rawOutput;
      let recommendedIds = [];

      try {
        const parsed = JSON.parse(rawOutput);
        if (parsed && typeof parsed.reply === "string") {
          parsedReply = parsed.reply.trim();
        }
        if (parsed && Array.isArray(parsed.recommendedProductIds)) {
          recommendedIds = parsed.recommendedProductIds;
        }
      } catch {
        // If model returned plain text, keep sanitized raw output
      }

      const validProductIds = new Set(APP_CONFIG.products.map((p) => p.id));
      const uniqueRecommendedIds = [...new Set(recommendedIds)]
        .filter((id) => typeof id === "string" && validProductIds.has(id))
        .slice(0, 3);

      const recommendations = uniqueRecommendedIds
        .map((id) => APP_CONFIG.products.find((p) => p.id === id))
        .filter(Boolean)
        .map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          image: p.image,
          plateStyle: p.plateStyle || null,
          totalStock: getTotalStock(p),
        }));

      if (!parsedReply) {
        return res.status(502).json({
          error: "Respons AI kosong. Silakan ulangi pertanyaan Anda.",
        });
      }

      return res.json({
        reply: parsedReply,
        recommendations,
      });
    } catch (err) {
      const mapped = extractGeminiErrorMessage(err);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Centralized 404 for unknown API routes
  router.use((_req, res) => {
    res.status(404).json({ error: "Endpoint API tidak ditemukan." });
  });

  return router;
}
