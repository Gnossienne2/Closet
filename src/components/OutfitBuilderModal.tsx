import { useEffect, useMemo, useState } from "react";
import { Check, Layers, X } from "lucide-react";
import {
  GARMENT_CATEGORIES,
  GarmentCategory,
  GarmentItem,
  OutfitItem,
} from "../types/wardrobe";
import { GarmentImage } from "./GarmentImage";

interface OutfitBuilderModalProps {
  isOpen: boolean;
  garments: GarmentItem[];
  existingCollections: string[];
  onClose: () => void;
  onSaveOutfit: (outfit: OutfitItem) => Promise<void>;
}

export function OutfitBuilderModal({
  isOpen,
  garments,
  existingCollections,
  onClose,
  onSaveOutfit,
}: OutfitBuilderModalProps) {
  const [activeCategory, setActiveCategory] = useState<GarmentCategory>(
    "Abrigos/chaquetas"
  );
  const [selectedSingleByCat, setSelectedSingleByCat] = useState<
    Partial<Record<GarmentCategory, string>>
  >({});
  const [selectedComplementIds, setSelectedComplementIds] = useState<string[]>(
    []
  );
  const [outfitName, setOutfitName] = useState("");
  const [collectionName, setCollectionName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setActiveCategory("Abrigos/chaquetas");
      setSelectedSingleByCat({});
      setSelectedComplementIds([]);
      setOutfitName("");
      setCollectionName("");
      setSaving(false);
    }
  }, [isOpen]);

  const garmentMap = useMemo(() => {
    const map = new Map<string, GarmentItem>();
    for (const g of garments) {
      map.set(g.id, g);
    }
    return map;
  }, [garments]);

  const garmentsInActiveCategory = useMemo(
    () => garments.filter((g) => g.category === activeCategory),
    [garments, activeCategory]
  );

  const selectedGarments = useMemo(() => {
    const list: GarmentItem[] = [];
    for (const cat of GARMENT_CATEGORIES) {
      if (cat === "Complementos") {
        for (const id of selectedComplementIds) {
          const item = garmentMap.get(id);
          if (item) list.push(item);
        }
      } else {
        const id = selectedSingleByCat[cat];
        if (id) {
          const item = garmentMap.get(id);
          if (item) list.push(item);
        }
      }
    }
    return list;
  }, [selectedSingleByCat, selectedComplementIds, garmentMap]);

  if (!isOpen) return null;

  const handleToggleGarment = (garment: GarmentItem) => {
    if (garment.category === "Complementos") {
      setSelectedComplementIds((prev) =>
        prev.includes(garment.id)
          ? prev.filter((id) => id !== garment.id)
          : [...prev, garment.id]
      );
    } else {
      setSelectedSingleByCat((prev) => {
        const current = prev[garment.category];
        if (current === garment.id) {
          const copy = { ...prev };
          delete copy[garment.category];
          return copy;
        }
        return { ...prev, [garment.category]: garment.id };
      });
    }
  };

  const isSelected = (garment: GarmentItem) => {
    if (garment.category === "Complementos") {
      return selectedComplementIds.includes(garment.id);
    }
    return selectedSingleByCat[garment.category] === garment.id;
  };

  const countInCategory = (cat: GarmentCategory) => {
    if (cat === "Complementos") return selectedComplementIds.length;
    return selectedSingleByCat[cat] ? 1 : 0;
  };

  const canSave =
    selectedGarments.length >= 2 &&
    outfitName.trim().length > 0 &&
    collectionName.trim().length > 0 &&
    !saving;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      const outfit: OutfitItem = {
        id: `outfit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: outfitName.trim(),
        collectionName: collectionName.trim(),
        garmentIds: selectedGarments.map((g) => g.id),
        createdAt: Date.now(),
      };
      await onSaveOutfit(outfit);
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
      aria-labelledby="outfit-builder-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-2xl bg-[#FAF7F2] border border-[#4A3728]/15 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#4A3728]/10 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="outfit-builder-title"
              className="font-serif text-2xl sm:text-3xl font-semibold text-[#261A12]"
            >
              Crear nuevo conjunto
            </h2>
            <p className="text-xs sm:text-sm text-[#7A6858]">
              Elige hasta una prenda por categoría, y varios complementos si lo deseas.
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

        {/* Main Workspace Split */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Category picker + Wardrobe items */}
          <div className="lg:col-span-7 p-6 border-b lg:border-b-0 lg:border-r border-[#4A3728]/10 space-y-5">
            {/* Category Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {GARMENT_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat;
                const selCount = countInCategory(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#3D2B1F] text-[#FAF7F2]"
                        : selCount > 0
                        ? "bg-[#EAE1D3] text-[#261A12] border border-[#6F4E37]/30"
                        : "bg-[#F4EFE6] text-[#5C493A] hover:bg-[#EAE1D3]/70"
                    }`}
                  >
                    <span>{cat}</span>
                    {selCount > 0 && (
                      <span className="ml-1.5 tabular-nums opacity-90">
                        ({selCount})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-[#7A6858]">
              <span className="font-medium text-[#3D2B1F]">{activeCategory}</span>
              <span>
                {activeCategory === "Complementos"
                  ? "Puedes seleccionar más de uno"
                  : "Máximo 1 prenda en esta categoría"}
              </span>
            </div>

            {garmentsInActiveCategory.length === 0 ? (
              <div className="py-12 px-4 rounded-xl bg-[#F4EFE6] border border-[#4A3728]/10 text-center">
                <p className="text-sm text-[#7A6858]">
                  Aún no tienes prendas en <strong>{activeCategory}</strong>.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {garmentsInActiveCategory.map((item) => {
                  const selected = isSelected(item);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleToggleGarment(item)}
                      className={`group relative text-left rounded-xl overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? "border-[#3D2B1F] ring-2 ring-[#3D2B1F] bg-[#F4EFE6]"
                          : "border-[#4A3728]/12 bg-white hover:border-[#6F4E37]/50"
                      }`}
                    >
                      <div className="aspect-[3/4] w-full bg-white p-2">
                        <GarmentImage
                          src={item.imageUrl}
                          alt={item.name}
                          isCatalogWhite={item.isAiPolished}
                        />
                      </div>
                      {selected && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#3D2B1F] text-[#FAF7F2] flex items-center justify-center shadow-sm">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Live Outfit Board + Name & Collection */}
          <div className="lg:col-span-5 p-6 bg-[#F4EFE6]/65 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6F4E37]">
                  Vista previa del conjunto
                </span>
                <span className="text-xs text-[#7A6858] tabular-nums">
                  {selectedGarments.length}{" "}
                  {selectedGarments.length === 1 ? "pieza" : "piezas"}
                </span>
              </div>

              {selectedGarments.length === 0 ? (
                <div className="py-12 px-4 rounded-xl bg-[#FAF7F2] border border-dashed border-[#4A3728]/20 text-center">
                  <Layers className="w-7 h-7 text-[#7A6858] mx-auto mb-2 opacity-60" />
                  <p className="text-sm text-[#7A6858]">
                    Selecciona al menos 2 prendas de la izquierda para componer tu conjunto.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#FAF7F2] border border-[#4A3728]/12">
                  {selectedGarments.map((g) => (
                    <div
                      key={g.id}
                      className="relative group aspect-[3/4] rounded-lg overflow-hidden bg-white border border-[#4A3728]/10 p-1.5"
                    >
                      <GarmentImage
                        src={g.imageUrl}
                        alt={g.name}
                        isCatalogWhite={g.isAiPolished}
                      />
                      <button
                        type="button"
                        onClick={() => handleToggleGarment(g)}
                        aria-label={`Quitar ${g.name}`}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#261A12]/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="outfit-name"
                  className="block text-xs font-medium text-[#5C493A] mb-1.5"
                >
                  Nombre del conjunto
                </label>
                <input
                  id="outfit-name"
                  type="text"
                  value={outfitName}
                  onChange={(e) => setOutfitName(e.target.value)}
                  placeholder="Ej. Look oficina martes"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#4A3728]/15 text-sm text-[#261A12] placeholder:text-[#7A6858]/70 focus:outline-none focus:border-[#6F4E37]"
                />
              </div>

              <div>
                <label
                  htmlFor="collection-name"
                  className="block text-xs font-medium text-[#5C493A] mb-1.5"
                >
                  Nombre de la colección
                </label>
                <input
                  id="collection-name"
                  type="text"
                  value={collectionName}
                  onChange={(e) => setCollectionName(e.target.value)}
                  placeholder="Ej. Esenciales de Otoño"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#4A3728]/15 text-sm text-[#261A12] placeholder:text-[#7A6858]/70 focus:outline-none focus:border-[#6F4E37]"
                />
                {existingCollections.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {existingCollections.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setCollectionName(col)}
                        className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                          collectionName === col
                            ? "bg-[#6F4E37] text-[#FAF7F2]"
                            : "bg-[#EAE1D3] text-[#5C493A] hover:text-[#261A12]"
                        }`}
                      >
                        {col}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={!canSave}
                onClick={handleSave}
                className="w-full py-3 rounded-lg bg-[#3D2B1F] hover:bg-[#573E2D] disabled:opacity-45 disabled:cursor-not-allowed text-[#FAF7F2] text-sm font-medium transition-colors cursor-pointer"
              >
                {saving ? "Guardando conjunto..." : "Guardar en colección"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
