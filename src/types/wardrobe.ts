export const GARMENT_CATEGORIES = [
  "Abrigos/chaquetas",
  "Faldas",
  "Pantalones",
  "Zapatos",
  "Tops",
  "Camisetas",
  "Bolsos",
  "Complementos",
] as const;

export type GarmentCategory = (typeof GARMENT_CATEGORIES)[number];

export interface GarmentItem {
  id: string;
  name: string;
  category: GarmentCategory;
  imageUrl: string;
  originalImageUrl?: string;
  isAiPolished: boolean;
  createdAt: number;
}

export interface OutfitItem {
  id: string;
  name: string;
  collectionName: string;
  garmentIds: string[];
  createdAt: number;
}

export interface PolishGarmentResponse {
  polishedImageUrl: string;
  suggestedName?: string;
  suggestedCategory?: GarmentCategory;
}
