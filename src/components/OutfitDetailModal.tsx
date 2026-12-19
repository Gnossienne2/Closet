import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { GarmentItem, OutfitItem } from "../types/wardrobe";
import { GarmentImage } from "./GarmentImage";

interface OutfitDetailModalProps {
  outfit: OutfitItem | null;
  garments: GarmentItem[];
  onClose: () => void;
  onUpdate: (updated: OutfitItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function OutfitDetailModal({
  outfit,
  garments,
  onClose,
  onUpdate,
  onDelete,
}: OutfitDetailModalProps) {
  const [name, setName] = useState(outfit?.name ?? "");
  const [collectionName, setCollectionName] = useState(
    outfit?.collectionName ?? ""
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!outfit) return null;

  const garmentMap = new Map(garments.map((g) => [g.id, g]));
  const items = outfit.garmentIds
    .map((id) => garmentMap.get(id))
    .filter((g): g is GarmentItem => Boolean(g));

  const handleSave = async () => {
    if (!name.trim() || !collectionName.trim()) return;
    setSaving(true);
    try {
      await onUpdate({
        ...outfit,
        name: name.trim(),
        collectionName: collectionName.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await onDelete(outfit.id);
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
      aria-labelledby="outfit-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-[#FAF7F2] border border-[#4A3728]/15 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#4A3728]/10 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6F4E37]">
              {outfit.collectionName}
            </p>
            <h2
              id="outfit-detail-title"
              className="font-serif text-3xl font-semibold text-[#261A12]"
            >
              {outfit.name}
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

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {items.map((piece) => (
              <div
                key={piece.id}
                className="rounded-xl bg-white border border-[#4A3728]/12 overflow-hidden"
              >
                <div className="aspect-[3/4] p-2.5">
                  <GarmentImage
                    src={piece.imageUrl}
                    alt={piece.name}
                    isCatalogWhite={piece.isAiPolished}
                  />
                </div>
                <div className="px-3 py-2 bg-[#F4EFE6] border-t border-[#4A3728]/8">
                  <p className="text-xs font-semibold text-[#261A12] truncate">
                    {piece.name}
                  </p>
                  <p className="text-[11px] text-[#7A6858] truncate">
                    {piece.category}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#4A3728]/10">
            <div>
              <label
                htmlFor="detail-outfit-name"
                className="block text-xs font-medium text-[#5C493A] mb-1.5"
              >
                Nombre del conjunto
              </label>
              <input
                id="detail-outfit-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4EFE6] border border-[#4A3728]/15 text-sm text-[#261A12] focus:outline-none focus:border-[#6F4E37]"
              />
            </div>

            <div>
              <label
                htmlFor="detail-collection-name"
                className="block text-xs font-medium text-[#5C493A] mb-1.5"
              >
                Colección
              </label>
              <input
                id="detail-collection-name"
                type="text"
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4EFE6] border border-[#4A3728]/15 text-sm text-[#261A12] focus:outline-none focus:border-[#6F4E37]"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#F4EFE6] border-t border-[#4A3728]/10 flex items-center justify-between gap-3">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#8C3B2B] hover:bg-[#8C3B2B]/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Eliminar conjunto</span>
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
            disabled={saving || !name.trim() || !collectionName.trim()}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#3D2B1F] hover:bg-[#573E2D] disabled:opacity-50 text-[#FAF7F2] text-sm font-medium transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Guardar cambios</span>
          </button>
        </div>
      </div>
    </div>
  );
}
