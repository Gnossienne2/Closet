import { useMemo, useState } from "react";
import { Search, Shirt } from "lucide-react";
import {
  GARMENT_CATEGORIES,
  GarmentCategory,
  GarmentItem,
} from "../types/wardrobe";
import { GarmentImage } from "./GarmentImage";

interface WardrobeViewProps {
  garments: GarmentItem[];
  onSelectGarment: (garment: GarmentItem) => void;
  onQuickUpload: () => void;
}

export function WardrobeView({
  garments,
  onSelectGarment,
  onQuickUpload,
}: WardrobeViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "Todas" | GarmentCategory
  >("Todas");
  const [searchQuery, setSearchQuery] = useState("");

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Todas: garments.length };
    for (const cat of GARMENT_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const item of garments) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [garments]);

  const filteredGarments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return garments.filter((g) => {
      const matchesCategory =
        selectedCategory === "Todas" || g.category === selectedCategory;
      const matchesQuery =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [garments, selectedCategory, searchQuery]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
      {/* Editorial Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#4A3728]/12">
        <div className="max-w-2xl">
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#261A12] tracking-tight leading-[1.08] text-balance">
            Tu Armario Personal
          </h1>
          <p className="text-sm sm:text-base text-[#7A6858] mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="tabular-nums font-medium text-[#3D2B1F]">
              {garments.length} {garments.length === 1 ? "prenda" : "prendas"}
            </span>
            <span aria-hidden="true">·</span>
            <span>Organizadas por categoría en formato catálogo</span>
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#7A6858] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar prenda..."
            aria-label="Buscar prenda en tu armario"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#4A3728]/15 text-sm text-[#261A12] placeholder:text-[#7A6858]/70 focus:outline-none focus:border-[#6F4E37]"
          />
        </div>
      </section>

      {/* Interactive Category Filter Bar */}
      <section
        aria-label="Filtrar por categoría"
        className="pt-6 pb-8 overflow-x-auto"
      >
        <div className="flex items-center gap-1.5 p-1 bg-[#EAE1D3]/70 rounded-xl w-max min-w-full sm:min-w-0">
          {(["Todas", ...GARMENT_CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3D2B1F] ${
                  isActive
                    ? "bg-[#3D2B1F] text-[#FAF7F2] shadow-sm"
                    : "text-[#5C493A] hover:text-[#261A12] hover:bg-[#FAF7F2]/60"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`ml-1.5 tabular-nums text-xs ${
                    isActive ? "text-[#EAE1D3]" : "text-[#7A6858]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog Grid */}
      {filteredGarments.length === 0 ? (
        <div className="py-16 px-6 rounded-2xl bg-[#FAF7F2] border border-[#4A3728]/12 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#EAE1D3] text-[#6F4E37] flex items-center justify-center mx-auto mb-4">
            <Shirt className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#261A12]">
            {garments.length === 0
              ? "Tu armario está vacío"
              : "No hay prendas en esta categoría"}
          </h2>
          <p className="text-sm text-[#7A6858] mt-1.5 max-w-md mx-auto">
            {garments.length === 0
              ? "Sube tu primera prenda para empezar a construir tu catálogo personal."
              : "Prueba con otra categoría o añade una nueva prenda desde el botón Crear."}
          </p>
          <button
            type="button"
            onClick={onQuickUpload}
            className="mt-5 px-5 py-2.5 rounded-lg bg-[#3D2B1F] hover:bg-[#573E2D] text-[#FAF7F2] text-sm font-medium transition-colors cursor-pointer"
          >
            Subir prenda
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
          {filteredGarments.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectGarment(item)}
              aria-label={`${item.name || item.category} — ver o editar prenda`}
              className="group text-left rounded-xl bg-white border border-[#4A3728]/12 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#3D2B1F] cursor-pointer"
            >
              <div className="aspect-[3/4] w-full bg-white p-3 overflow-hidden">
                <GarmentImage
                  src={item.imageUrl}
                  alt={item.name || item.category}
                  isCatalogWhite={item.isAiPolished}
                  className="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
