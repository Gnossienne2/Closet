import { Plus } from "lucide-react";

export type AppSection = "wardrobe" | "outfits";

interface HeaderProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onOpenCreate: () => void;
}

export function Header({
  activeSection,
  onNavigate,
  onOpenCreate,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F4EFE6]/95 backdrop-blur-sm border-b border-[#4A3728]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("wardrobe")}
          className="font-serif text-2xl sm:text-[26px] font-semibold tracking-tight text-[#261A12] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6F4E37]"
        >
          Atelier
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-6 sm:gap-8 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigate("wardrobe")}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6F4E37] ${
              activeSection === "wardrobe"
                ? "text-[#261A12] font-semibold"
                : "text-[#7A6858] hover:text-[#261A12]"
            }`}
          >
            Armario
            {activeSection === "wardrobe" && (
              <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#3D2B1F]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate("outfits")}
            className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6F4E37] ${
              activeSection === "outfits"
                ? "text-[#261A12] font-semibold"
                : "text-[#7A6858] hover:text-[#261A12]"
            }`}
          >
            Conjuntos
            {activeSection === "outfits" && (
              <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#3D2B1F]" />
            )}
          </button>
        </nav>

        {/* Zone 3: Single primary CTA button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#3D2B1F] hover:bg-[#573E2D] active:scale-[0.98] text-[#FAF7F2] text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D2B1F]"
          >
            <Plus className="w-4 h-4" />
            <span>Crear</span>
          </button>
        </div>
      </div>
    </header>
  );
}
