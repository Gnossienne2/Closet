import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import {
  GARMENT_CATEGORIES,
  GarmentCategory,
  GarmentItem,
} from "../types/wardrobe";
import { GarmentImage } from "./GarmentImage";

interface GarmentDetailModalProps {
  garment: GarmentItem | null;
  onClose: () => void;
  onUpdate: (updated: GarmentItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function GarmentDetailModal({
  garment,
  onClose,
  onUpdate,
  onDelete,
}: GarmentDetailModalProps) {
  const [name, setName] = useState(garment?.name ?? "");
  const [category, setCategory] = useState<GarmentCategory>(
    garment?.category ?? "Tops"
  );
  const [showOriginal, setShowOriginal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!garment) return null;

  const hasOriginal = Boolean(
    garment.originalImageUrl && garment.originalImageUrl !== garment.imageUrl
  );
  const displayUrl =
    showOriginal && garment.originalImageUrl
      ? garment.originalImageUrl
      : garment.imageUrl;

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onUpdate({
        ...garment,
        name: name.trim(),
        category,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await onDelete(garment.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#261A12]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="garment-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#FAF7F2] border border-[#4A3728]/15 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Image showcase */}
        <div className="bg-white p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#4A3728]/10">
          <div className="aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-lg">
            <GarmentImage
              src={displayUrl}
              alt={garment.name}
              isCatalogWhite={!showOriginal && garment.isAiPolished}
            />
          </div>
          {hasOriginal && (
            <div className="mt-4 flex items-center gap-1 p-1 bg-[#F4EFE6] rounded-lg">
              <button
                type="button"
                onClick={() => setShowOriginal(false)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  !showOriginal
                    ? "bg-[#3D2B1F] text-[#FAF7F2]"
                    : "text-[#7A6858] hover:text-[#261A12]"
                }`}
              >
                Catálogo IA
              </button>
              <button
                type="button"
                onClick={() => setShowOriginal(true)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  showOriginal
                    ? "bg-[#3D2B1F] text-[#FAF7F2]"
                    : "text-[#7A6858] hover:text-[#261A12]"
                }`}
              >
                Foto original
              </button>
            </div>
          )}
        </div>

        {/* Right: Editable details */}
        <div className="p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#7A6858]">
                  {garment.isAiPolished ? "Pulida con IA" : "Imagen original"}
                </p>
                <h2
                  id="garment-detail-title"
                  className="font-serif text-2xl font-semibold text-[#261A12] mt-0.5"
                >
                  Editar prenda
                </h2>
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

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="edit-garment-name"
                  className="block text-xs font-medium text-[#5C493A] mb-1.5"
                >
                  Nombre de la prenda
                </label>
                <input
                  id="edit-garment-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4EFE6] border border-[#4A3728]/15 text-sm text-[#261A12] focus:outline-none focus:border-[#6F4E37]"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-garment-category"
                  className="block text-xs font-medium text-[#5C493A] mb-1.5"
                >
                  Categoría
                </label>
                <select
                  id="edit-garment-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as GarmentCategory)
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4EFE6] border border-[#4A3728]/15 text-sm text-[#261A12] focus:outline-none focus:border-[#6F4E37]"
                >
                  {GARMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#4A3728]/10 flex items-center justify-between gap-3">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#8C3B2B] hover:bg-[#8C3B2B]/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Eliminar</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleDelete}
                  className="px-3 py-2 rounded-lg bg-[#8C3B2B] text-white text-xs font-medium cursor-pointer"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-2 text-xs text-[#7A6858] hover:text-[#261A12] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={saving || !name.trim()}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#3D2B1F] hover:bg-[#573E2D] disabled:opacity-50 text-[#FAF7F2] text-sm font-medium transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Guardar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
