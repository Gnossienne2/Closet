import { Layers, Shirt, X } from "lucide-react";

interface CreateChoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUploadGarment: () => void;
  onSelectCreateOutfit: () => void;
}

export function CreateChoiceModal({
  isOpen,
  onClose,
  onSelectUploadGarment,
  onSelectCreateOutfit,
}: CreateChoiceModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#261A12]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-choice-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#FAF7F2] border border-[#4A3728]/15 shadow-xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2
              id="create-choice-title"
              className="font-serif text-3xl font-semibold text-[#261A12] leading-tight"
            >
              ¿Qué quieres crear?
            </h2>
            <p className="text-sm text-[#7A6858] mt-1">
              Elige entre añadir una nueva prenda o combinar piezas en un conjunto.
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

        <div className="grid gap-3.5">
          <button
            type="button"
            onClick={onSelectUploadGarment}
            className="group flex items-start gap-4 p-4 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE1D3] border border-[#4A3728]/12 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3D2B1F]"
          >
            <div className="w-11 h-11 rounded-lg bg-[#3D2B1F] text-[#FAF7F2] flex items-center justify-center shrink-0">
              <Shirt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-base font-semibold text-[#261A12] group-hover:text-[#3D2B1F]">
                Subir prenda
              </div>
              <p className="text-sm text-[#7A6858] mt-0.5 leading-relaxed">
                Sube una foto y elige si la IA la pule con fondo blanco centrado o si la guardas tal cual.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onSelectCreateOutfit}
            className="group flex items-start gap-4 p-4 rounded-xl bg-[#F4EFE6] hover:bg-[#EAE1D3] border border-[#4A3728]/12 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3D2B1F]"
          >
            <div className="w-11 h-11 rounded-lg bg-[#6F4E37] text-[#FAF7F2] flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-base font-semibold text-[#261A12] group-hover:text-[#3D2B1F]">
                Crear conjunto
              </div>
              <p className="text-sm text-[#7A6858] mt-0.5 leading-relaxed">
                Combina una prenda por categoría y varios complementos en una colección con nombre.
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
