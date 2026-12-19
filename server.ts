import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const CATEGORIES = [
  "Abrigos/chaquetas",
  "Faldas",
  "Pantalones",
  "Zapatos",
  "Tops",
  "Camisetas",
  "Bolsos",
  "Complementos",
] as const;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const GARMENT_TAG_SCHEMA = {
  type: "object",
  properties: {
    suggestedName: {
      type: "string",
      description:
        "Etiqueta corta en español para búsqueda interna (p. ej. Gabardina camel)",
    },
    suggestedCategory: {
      type: "string",
      enum: [...CATEGORIES],
      description: "Categoría exacta del armario",
    },
  },
  required: ["suggestedName", "suggestedCategory"],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.post("/api/polish-garment", async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (!imageBase64 || !mimeType) {
        res.status(400).json({ error: "Falta la imagen para procesar con IA." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            "No se encontró GEMINI_API_KEY en el entorno. Añade tu clave en .env (local) o en Environment Variables de Vercel.",
        });
        return;
      }

      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, "");

      const [imageResult, tagResult] = await Promise.allSettled([
        ai.interactions.create({
          model: "gemini-3.1-flash-lite-image",
          input: [
            {
              type: "image",
              data: cleanBase64,
              mime_type: mimeType,
            },
            {
              type: "text",
              text: "Transform this photo into a minimalist commercial fashion e-commerce catalog shot. Isolate ONLY the main garment or accessory, completely removing any person, skin, hands, hanger, bed, floor, shadows, or background clutter. Render the exact same garment cleanly straightened and neatly arranged (flat-lay or ghost mannequin style), perfectly centered with balanced white margins on a pure solid #FFFFFF studio white background. Preserve the exact fabric color, pattern, buttons, seams, and details of the original garment.",
            },
          ],
          response_format: {
            type: "image",
            aspect_ratio: "3:4",
          },
          store: false,
        }),
        ai.interactions.create({
          model: "gemini-4-hydrogen",
          system_instruction:
            "Clasifica la prenda o accesorio principal y devuelve únicamente JSON válido.",
          input: [
            {
              type: "image",
              data: cleanBase64,
              mime_type: mimeType,
            },
            {
              type: "text",
              text: `Devuelve una etiqueta corta en español (máximo 4 palabras) y elige la categoría exacta entre: ${CATEGORIES.join(", ")}.`,
            },
          ],
          generation_config: { thinking_level: "low" },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: GARMENT_TAG_SCHEMA,
          },
          store: false,
        }),
      ]);

      if (imageResult.status === "rejected") {
        throw imageResult.reason;
      }

      const edited = imageResult.value.output_image;
      if (!edited?.data) {
        res.status(502).json({
          error:
            "El modelo de imagen no devolvió una fotografía generada. Verifica que tu GEMINI_API_KEY tenga facturación habilitada para modelos de imagen.",
        });
        return;
      }

      const outMime = edited.mime_type || "image/png";
      const polishedImageUrl = `data:${outMime};base64,${edited.data}`;

      let suggestedName: string | undefined;
      let suggestedCategory: (typeof CATEGORIES)[number] | undefined;

      if (tagResult.status === "fulfilled" && tagResult.value.output_text) {
        try {
          const parsed = JSON.parse(tagResult.value.output_text.trim());
          suggestedName = parsed.suggestedName;
          suggestedCategory = parsed.suggestedCategory;
        } catch {
          // Optional metadata parsing failure should not block the image result
        }
      }

      res.json({
        polishedImageUrl,
        suggestedName,
        suggestedCategory,
      });
    } catch (err: unknown) {
      console.error("Error en /api/polish-garment:", err);
      const rawMessage =
        err instanceof Error
          ? err.message
          : "Error inesperado al procesar la prenda con IA.";

      const isQuotaOrBilling =
        rawMessage.includes("429") ||
        rawMessage.includes("RESOURCE_EXHAUSTED") ||
        rawMessage.includes("quota") ||
        rawMessage.includes("billing");

      const status = isQuotaOrBilling ? 429 : 500;
      const friendlyMessage = isQuotaOrBilling
        ? "Tu clave GEMINI_API_KEY necesita tener facturación activa (nivel de pago) para usar el modelo generativo de imagen gemini-3.1-flash-lite-image."
        : rawMessage;

      res.status(status).json({ error: friendlyMessage });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Atelier server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
