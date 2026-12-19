import { GoogleGenAI } from "@google/genai";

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

const GARMENT_TAG_SCHEMA = {
  type: "object",
  properties: {
    suggestedName: { type: "string" },
    suggestedCategory: {
      type: "string",
      enum: [...CATEGORIES],
    },
  },
  required: ["suggestedName", "suggestedCategory"],
};

export default async function handler(
  req: { method?: string; body?: { imageBase64?: string; mimeType?: string } },
  res: { status: (code: number) => { json: (body: unknown) => void } }
) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const { imageBase64, mimeType } = req.body ?? {};
    if (!imageBase64 || !mimeType) {
      res.status(400).json({ error: "Falta la imagen para procesar con IA." });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error:
          "Configura GEMINI_API_KEY en las variables de entorno de Vercel o en tu archivo .env local.",
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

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
          "El modelo de imagen no devolvió una fotografía generada. Verifica que tu GEMINI_API_KEY tenga facturación habilitada.",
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
        // Optional metadata failure should not fail image generation
      }
    }

    res.status(200).json({
      polishedImageUrl,
      suggestedName,
      suggestedCategory,
    });
  } catch (err: unknown) {
    const rawMessage =
      err instanceof Error
        ? err.message
        : "Error inesperado al procesar la prenda con IA.";

    const isQuotaOrBilling =
      rawMessage.includes("429") ||
      rawMessage.includes("RESOURCE_EXHAUSTED") ||
      rawMessage.includes("quota") ||
      rawMessage.includes("billing");

    res.status(isQuotaOrBilling ? 429 : 500).json({
      error: isQuotaOrBilling
        ? "Tu clave GEMINI_API_KEY necesita tener facturación activa para usar gemini-3.1-flash-lite-image."
        : rawMessage,
    });
  }
}
