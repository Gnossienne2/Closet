import { useEffect, useMemo, useState } from "react";
import { AppSection, Header } from "./components/Header";
import { CreateChoiceModal } from "./components/CreateChoiceModal";
import { WardrobeView } from "./components/WardrobeView";
import { OutfitsView } from "./components/OutfitsView";
import { UploadGarmentModal } from "./components/UploadGarmentModal";
import { OutfitBuilderModal } from "./components/OutfitBuilderModal";
import { GarmentDetailModal } from "./components/GarmentDetailModal";
import { OutfitDetailModal } from "./components/OutfitDetailModal";
import { GarmentItem, OutfitItem } from "./types/wardrobe";
import {
  deleteGarment,
  deleteOutfit,
  loadWardrobeData,
  saveGarment,
  saveOutfit,
} from "./utils/storage";

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>("wardrobe");
  const [garments, setGarments] = useState<GarmentItem[]>([]);
  const [outfits, setOutfits] = useState<OutfitItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Unified "+ Crear" choice modal & creator modals
  const [isCreateChoiceOpen, setIsCreateChoiceOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isOutfitBuilderOpen, setIsOutfitBuilderOpen] = useState(false);

  // Detail modals
  const [selectedGarment, setSelectedGarment] = useState<GarmentItem | null>(
    null
  );
  const [selectedOutfit, setSelectedOutfit] = useState<OutfitItem | null>(null);

  useEffect(() => {
    let active = true;
    loadWardrobeData()
      .then((data) => {
        if (!active) return;
        setGarments(data.garments);
        setOutfits(data.outfits);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const existingCollections = useMemo(
    () =>
      Array.from(
        new Set(outfits.map((o) => o.collectionName.trim()).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, "es")),
    [outfits]
  );

  const handleSaveGarment = async (item: GarmentItem) => {
    await saveGarment(item);
    setGarments((prev) => {
      const exists = prev.some((g) => g.id === item.id);
      if (exists) {
        return prev.map((g) => (g.id === item.id ? item : g));
      }
      return [item, ...prev];
    });
  };

  const handleDeleteGarment = async (id: string) => {
    await deleteGarment(id);
    setGarments((prev) => prev.filter((g) => g.id !== id));
    setOutfits((prev) =>
      prev.map((o) => ({
        ...o,
        garmentIds: o.garmentIds.filter((gid) => gid !== id),
      }))
    );
  };

  const handleSaveOutfit = async (outfit: OutfitItem) => {
    await saveOutfit(outfit);
    setOutfits((prev) => {
      const exists = prev.some((o) => o.id === outfit.id);
      if (exists) {
        return prev.map((o) => (o.id === outfit.id ? outfit : o));
      }
      return [outfit, ...prev];
    });
    setActiveSection("outfits");
  };

  const handleDeleteOutfit = async (id: string) => {
    await deleteOutfit(id);
    setOutfits((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F4EFE6] text-[#261A12] flex flex-col">
      <Header
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onOpenCreate={() => setIsCreateChoiceOpen(true)}
      />

      <div className="flex-1">
        {loading ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
            <div className="h-10 w-64 rounded-lg bg-[#EAE1D3] animate-pulse mb-8" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-xl bg-[#EAE1D3]/70 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : activeSection === "wardrobe" ? (
          <WardrobeView
            garments={garments}
            onSelectGarment={setSelectedGarment}
            onQuickUpload={() => setIsUploadModalOpen(true)}
          />
        ) : (
          <OutfitsView
            outfits={outfits}
            garments={garments}
            onSelectOutfit={setSelectedOutfit}
            onQuickCreateOutfit={() => setIsOutfitBuilderOpen(true)}
          />
        )}
      </div>

      {/* Unified "+ Crear" choice dialog */}
      <CreateChoiceModal
        isOpen={isCreateChoiceOpen}
        onClose={() => setIsCreateChoiceOpen(false)}
        onSelectUploadGarment={() => {
          setIsCreateChoiceOpen(false);
          setIsUploadModalOpen(true);
        }}
        onSelectCreateOutfit={() => {
          setIsCreateChoiceOpen(false);
          setIsOutfitBuilderOpen(true);
        }}
      />

      {/* Upload Garment Modal */}
      <UploadGarmentModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSaveGarment={handleSaveGarment}
      />

      {/* Outfit Builder Modal */}
      <OutfitBuilderModal
        isOpen={isOutfitBuilderOpen}
        garments={garments}
        existingCollections={existingCollections}
        onClose={() => setIsOutfitBuilderOpen(false)}
        onSaveOutfit={handleSaveOutfit}
      />

      {/* Garment Detail Modal (key resets local state per garment) */}
      <GarmentDetailModal
        key={selectedGarment?.id ?? "closed"}
        garment={selectedGarment}
        onClose={() => setSelectedGarment(null)}
        onUpdate={handleSaveGarment}
        onDelete={handleDeleteGarment}
      />

      {/* Outfit Detail Modal */}
      <OutfitDetailModal
        key={selectedOutfit?.id ?? "closed"}
        outfit={selectedOutfit}
        garments={garments}
        onClose={() => setSelectedOutfit(null)}
        onUpdate={handleSaveOutfit}
        onDelete={handleDeleteOutfit}
      />
    </div>
  );
}
