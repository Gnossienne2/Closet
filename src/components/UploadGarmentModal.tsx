import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import {
  GARMENT_CATEGORIES,
  GarmentCategory,
  GarmentItem,
  PolishGarmentResponse,
} from "../types/wardrobe";
import {
  fileToResizedPayload,
  normalizeCatalogImage,
} from "../utils/imageProcessor";

interface UploadGarmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveGarment: (item: GarmentItem) => Promise<void>;
}

type UploadMode = "ai" | "original";

export function UploadGarmentModal({
  isOpen,
  onClose,
  onSaveGarment,
}: UploadGarmentModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<UploadMode>("ai");
  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [aiPayload, setAiPayload] = useState<{
    aiBase64: string;
    mimeType: string;
  } | null>(null);
  const [polishedDataUrl, setPolishedDataUrl] = useState<string | null>(null);
  const [showOriginalComparison, setShowOriginalComparison] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<GarmentCategory | "">("");

  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setMode("ai");
      setSourceDataUrl(null);
      setAiPayload(null);
      setPolishedDataUrl(null);
      setShowOriginalComparison(false);
      setName("");
      setCategory("");
      setProcessing(false);
      setSaving(false);
      setErrorMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const runAiPolish = async (payload: {
    aiBase64: string;
    mimeType: string;
  }) => {
    setProcessing(true);
    setErrorMsg(null);
    setShowOriginalComparison(false);

    try {
      const response = await fetch("/api/polish-garment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: payload.aiBase64,
          mimeType: payload.mimeType,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result?.error || "No se pudo procesar la prenda con IA."
        );
      }

      const data = result as PolishGarmentResponse;
      if (!name.trim() && data.suggestedName) {
        setName(data.suggestedName);
      }
      if (!category && data.suggestedCategory) {
        setCategory(data.suggestedCategory);
      }

      const normalized = await normalizeCatalogImage(data.polishedImageUrl);
      setPolishedDataUrl(normalized);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al pulir la imagen con IA."
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleFileSelected = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Selecciona un archivo de imagen válido (JPG, PNG o WebP).");
      return;
    }

    setErrorMsg(null);
    try {
      const prepared = await fileToResizedPayload(file);
      setSourceDataUrl(prepared.sourceDataUrl);
      const payload = {
        aiBase64: prepared.aiBase64,
        mimeType: prepared.mimeType,
      };
      setAiPayload(payload);
      setPolishedDataUrl(null);

      if (mode === "ai") {
        await runAiPolish(payload);
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "No se pudo leer la imagen."
      );
    }
  };

  const handleModeSwitch = async (nextMode: UploadMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    if (
      nextMode === "ai" &&
      sourceDataUrl &&
      aiPayload &&
      !polishedDataUrl &&
      !processing
    ) {
      await runAiPolish(aiPayload);
    }
  };

  const activeImageUrl =
    mode === "ai" && polishedDataUrl && !showOriginalComparison
      ? polishedDataUrl
      : sourceDataUrl;

  const canSave =
    Boolean(sourceDataUrl) &&
    Boolean(category) &&
    !processing &&
    (mode === "original" || Boolean(polishedDataUrl));

  const handleSave = async () => {
    if (!canSave || !sourceDataUrl || !category) return;
    setSaving(true);
    try {
      const useAiImage = mode === "ai" && Boolean(polishedDataUrl);
      const item: GarmentItem = {
        id: `garment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: name.trim() || category,
        category,
        imageUrl: useAiImage ? polishedDataUrl! : sourceDataUrl,
        originalImageUrl: useAiImage ? sourceDataUrl : undefined,
        isAiPolished: useAiImage,
        createdAt: Date.now(),
      };
      await onSaveGarment(item);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#261A12]/45 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-garment-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-[#FAF7F2] border border-[#4A3728]/15 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#4A3728]/10 flex items-center justify-between gap-4">
          <div>
            <h2
              id="upload-garment-title"
              className="font-serif text-2xl sm:text-3xl font-semibold text-[#261A12]"
            >
              Subir prenda al armario
            </h2>
            <p className="text-xs sm:text-sm text-[#7A6858] mt-0.5">
              Elige si quieres que la IA pula la prenda en formato catálogo o subir la imagen tal cual.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-lg text-[#7A6858] hover:text-[#261A12] hover:bg-[#EAE1D3]/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Step 1: Explicit choice BEFORE uploading */}
          <div>
            <span className="block text-xs font-medium text-[#5C493A] mb-2">
              1. Modo de imagen antes de subir
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleModeSwitch("ai")}
                className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === "ai"
                    ? "bg-[#3D2B1F] text-[#FAF7F2] border-[#3D2B1F] shadow-sm"
                    : "bg-[#F4EFE6] text-[#261A12] border-[#4A3728]/15 hover:bg-[#EAE1D3]"
                }`}
              >
                <Sparkles
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    mode === "ai" ? "text-[#EAE1D3]" : "text-[#6F4E37]"
                  }`}
                />
                <div>
                  <div className="text-sm font-semibold">
                    Pulir con IA (fondo blanco)
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      mode === "ai" ? "text-[#EAE1D3]" : "text-[#7A6858]"
                    }`}
                  >
                    Genera una foto de catálogo con la prenda exacta centrada sobre blanco puro.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleModeSwitch("original")}
                className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === "original"
                    ? "bg-[#3D2B1F] text-[#FAF7F2] border-[#3D2B1F] shadow-sm"
                    : "bg-[#F4EFE6] text-[#261A12] border-[#4A3728]/15 hover:bg-[#EAE1D3]"
                }`}
              >
                <ImageIcon
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    mode === "original" ? "text-[#EAE1D3]" : "text-[#6F4E37]"
                  }`}
                />
                <div>
                  <div className="text-sm font-semibold">
                    Subir imagen tal cual
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      mode === "original" ? "text-[#EAE1D3]" : "text-[#7A6858]"
                    }`}
                  >
                    Conserva tu fotografía original sin edición ni cambios de fondo.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: Upload + Preview + Category */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelected(file);
                  e.target.value = "";
                }}
              />

              {!sourceDataUrl ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileSelected(file);
                  }}
                  className={`w-full aspect-[3/4] rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center transition-colors cursor-pointer ${
                    isDragging
                      ? "border-[#3D2B1F] bg-[#EAE1D3]"
                      : "border-[#4A3728]/25 bg-[#F4EFE6] hover:bg-[#EAE1D3]/70"
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-[#3D2B1F] text-[#FAF7F2] flex items-center justify-center mb-3">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-semibold text-[#261A12]">
                    Selecciona o arrastra una foto
                  </span>
                  <span className="text-xs text-[#7A6858] mt-1">
                    {mode === "ai"
                      ? "Se transformará en foto de catálogo con IA"
                      : "Se subirá con su aspecto original"}
                  </span>
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-white border border-[#4A3728]/15 flex items-center justify-center">
                    {activeImageUrl && (
                      <img
                        src={activeImageUrl}
                        alt="Vista previa de la prenda"
                        className={`w-full h-full ${
                          mode === "ai" && !showOriginalComparison
                            ? "object-contain bg-white"
                            : "object-cover"
                        }`}
                      />
                    )}
                    {processing && (
                      <div className="absolute inset-0 bg-[#FAF7F2]/85 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center">
                        <Loader2 className="w-7 h-7 text-[#3D2B1F] animate-spin mb-2" />
                        <p className="text-sm font-medium text-[#261A12]">
                          Creando foto de catálogo con IA...
                        </p>
                        <p className="text-xs text-[#7A6858] mt-0.5">
                          Aislando la prenda sobre fondo blanco puro
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C493A] hover:text-[#261A12] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Cambiar foto</span>
                    </button>

                    {mode === "ai" && polishedDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setShowOriginalComparison((prev) => !prev)
                        }
                        className="text-xs font-medium text-[#6F4E37] hover:text-[#3D2B1F] underline underline-offset-2 cursor-pointer"
                      >
                        {showOriginalComparison
                          ? "Ver resultado catálogo"
                          : "Comparar original"}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-7 space-y-5">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-[#8C3B2B]/10 border border-[#8C3B2B]/25 text-[#6D281B] text-xs sm:text-sm space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-6">
                    {aiPayload && (
                      <button
                        type="button"
                        onClick={() => runAiPolish(aiPayload)}
                        className="px-3 py-1 rounded-md bg-[#3D2B1F] text-[#FAF7F2] text-xs font-medium cursor-pointer"
                      >
                        Reintentar IA
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleModeSwitch("original")}
                      className="px-3 py-1 rounded-md bg-[#EAE1D3] text-[#261A12] text-xs font-medium cursor-pointer"
                    >
                      Usar imagen tal cual
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="garment-name"
                  className="block text-xs font-medium text-[#5C493A] mb-1.5"
                >
                  2. Etiqueta para buscar (opcional, no se muestra en el armario)
                </label>
                <input
                  id="garment-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Blazer beige de lino"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4EFE6] border border-[#4A3728]/15 text-sm text-[#261A12] placeholder:text-[#7A6858]/70 focus:outline-none focus:border-[#6F4E37]"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#5C493A] mb-2">
                  3. Selecciona su categoría (obligatorio)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {GARMENT_CATEGORIES.map((cat) => {
                    const selected = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium text-left border transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#3D2B1F] text-[#FAF7F2] border-[#3D2B1F]"
                            : "bg-[#F4EFE6] text-[#261A12] border-[#4A3728]/12 hover:bg-[#EAE1D3]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F4EFE6] border-t border-[#4A3728]/10 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-[#5C493A] hover:text-[#261A12] hover:bg-[#EAE1D3]/60 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canSave || saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#3D2B1F] hover:bg-[#573E2D] disabled:opacity-45 disabled:cursor-not-allowed text-[#FAF7F2] text-sm font-medium transition-colors cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            <span>Guardar en el armario</span>
          </button>
        </div>
      </div>
    </div>
  );
}
