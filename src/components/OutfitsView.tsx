import { useMemo, useState } from "react";
import { Layers } from "lucide-react";
import { GarmentItem, OutfitItem } from "../types/wardrobe";
import { GarmentImage } from "./GarmentImage";

interface OutfitsViewProps {
  outfits: OutfitItem[];
  garments: GarmentItem[];
  onSelectOutfit: (outfit: OutfitItem) => void;
  onQuickCreateOutfit: () => void;
}

export function OutfitsView({
  outfits,
  garments,
  onSelectOutfit,
  onQuickCreateOutfit,
}: OutfitsViewProps) {
  const [selectedCollection, setSelectedCollection] = useState<string>("Todas");

  const garmentMap = useMemo(() => {
    const map = new Map<string, GarmentItem>();
    for (const g of garments) {
      map.set(g.id, g);
    }
    return map;
  }, [garments]);

  const collections = useMemo(() => {
    const unique = Array.from(
      new Set(outfits.map((o) => o.collectionName.trim()).filter(Boolean))
    );
    return unique.sort((a, b) => a.localeCompare(b, "es"));
  }, [outfits]);

  const filteredOutfits = useMemo(() => {
    if (selectedCollection === "Todas") return outfits;
    return outfits.filter((o) => o.collectionName === selectedCollection);
  }, [outfits, selectedCollection]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
      {/* Header */}
      <section className="pb-8 border-b border-[#4A3728]/12">
        <div className="max-w-2xl">
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#261A12] tracking-tight leading-[1.08] text-balance">
            Conjuntos y Colecciones
          </h1>
          <p className="text-sm sm:text-base text-[#7A6858] mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="tabular-nums font-medium text-[#3D2B1F]">
              {outfits.length}{" "}
              {outfits.length === 1 ? "conjunto" : "conjuntos"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {collections.length}{" "}
              {collections.length === 1 ? "colección" : "colecciones"}
            </span>
          </p>
        </div>
      </section>

      {/* Collection Tabs */}
      {collections.length > 0 && (
        <section
          aria-label="Filtrar por colección"
          className="pt-6 pb-8 overflow-x-auto"
        >
          <div className="flex items-center gap-1.5 p-1 bg-[#EAE1D3]/70 rounded-xl w-max min-w-full sm:min-w-0">
            <button
              type="button"
              onClick={() => setSelectedCollection("Todas")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                selectedCollection === "Todas"
                  ? "bg-[#3D2B1F] text-[#FAF7F2] shadow-sm"
                  : "text-[#5C493A] hover:text-[#261A12] hover:bg-[#FAF7F2]/60"
              }`}
            >
              <span>Todas las colecciones</span>
              <span
                className={`ml-1.5 tabular-nums text-xs ${
                  selectedCollection === "Todas"
                    ? "text-[#EAE1D3]"
                    : "text-[#7A6858]"
                }`}
              >
                {outfits.length}
              </span>
            </button>

            {collections.map((col) => {
              const active = selectedCollection === col;
              const count = outfits.filter(
                (o) => o.collectionName === col
              ).length;
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => setSelectedCollection(col)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? "bg-[#3D2B1F] text-[#FAF7F2] shadow-sm"
                      : "text-[#5C493A] hover:text-[#261A12] hover:bg-[#FAF7F2]/60"
                  }`}
                >
                  <span>{col}</span>
                  <span
                    className={`ml-1.5 tabular-nums text-xs ${
                      active ? "text-[#EAE1D3]" : "text-[#7A6858]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Outfits Grid */}
      {filteredOutfits.length === 0 ? (
        <div className="mt-6 py-16 px-6 rounded-2xl bg-[#FAF7F2] border border-[#4A3728]/12 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#EAE1D3] text-[#6F4E37] flex items-center justify-center mx-auto mb-4">
            <Layers className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#261A12]">
            Aún no has creado conjuntos
          </h2>
          <p className="text-sm text-[#7A6858] mt-1.5 max-w-md mx-auto">
            Combina tus prendas favoritas en una colección con nombre para tener tus looks siempre listos.
          </p>
          <button
            type="button"
            onClick={onQuickCreateOutfit}
            className="mt-5 px-5 py-2.5 rounded-lg bg-[#3D2B1F] hover:bg-[#573E2D] text-[#FAF7F2] text-sm font-medium transition-colors cursor-pointer"
          >
            Crear conjunto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredOutfits.map((outfit) => {
            const items = outfit.garmentIds
              .map((id) => garmentMap.get(id))
              .filter((g): g is GarmentItem => Boolean(g));

            return (
              <button
                key={outfit.id}
                type="button"
                onClick={() => onSelectOutfit(outfit)}
                className="group text-left rounded-2xl bg-[#FAF7F2] border border-[#4A3728]/12 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#3D2B1F] cursor-pointer"
              >
                {/* Moodboard Collage */}
                <div className="p-4 bg-[#EAE1D3]/45 border-b border-[#4A3728]/10">
                  <div className="grid grid-cols-3 gap-2">
                    {items.slice(0, 6).map((piece) => (
                      <div
                        key={piece.id}
                        className="aspect-[3/4] rounded-lg bg-white p-1.5 border border-[#4A3728]/8 overflow-hidden"
                      >
                        <GarmentImage
                          src={piece.imageUrl}
                          alt={piece.name}
                          isCatalogWhite={piece.isAiPolished}
                          className="transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    ))}
                    {items.length === 0 && (
                      <div className="col-span-3 aspect-[4/3] flex items-center justify-center text-xs text-[#7A6858]">
                        Sin prendas asignadas
                      </div>
                    )}
                  </div>
                </div>

                {/* Metadata */}
                <div className="p-4 sm:p-5">
                  <h3 className="font-serif text-2xl font-semibold text-[#261A12] truncate">
                    {outfit.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-[#7A6858] truncate">
                    <span className="font-medium text-[#6F4E37] truncate">
                      {outfit.collectionName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums shrink-0">
                      {items.length} {items.length === 1 ? "pieza" : "piezas"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}
