import { GarmentItem, OutfitItem } from "../types/wardrobe";

const DB_NAME = "atelier_wardrobe_db";
const DB_VERSION = 1;
const STORE_GARMENTS = "garments";
const STORE_OUTFITS = "outfits";
const STORE_META = "meta";

const STARTER_GARMENTS: GarmentItem[] = [
  {
    id: "starter-trench",
    name: "Gabardina camel de lana",
    category: "Abrigos/chaquetas",
    imageUrl: "/src/assets/images/garment_trench_coat_1797544365627.jpg",
    isAiPolished: true,
    createdAt: 1734400001000,
  },
  {
    id: "starter-top",
    name: "Top de punto canalé crema",
    category: "Tops",
    imageUrl: "/src/assets/images/garment_knit_top_1797544366590.jpg",
    isAiPolished: true,
    createdAt: 1734400002000,
  },
  {
    id: "starter-trousers",
    name: "Pantalón ancho de pinzas espresso",
    category: "Pantalones",
    imageUrl: "/src/assets/images/garment_brown_trousers_1797544365976.jpg",
    isAiPolished: true,
    createdAt: 1734400003000,
  },
  {
    id: "starter-loafers",
    name: "Mocasines de piel chocolate",
    category: "Zapatos",
    imageUrl: "/src/assets/images/garment_leather_loafers_1797544367811.jpg",
    isAiPolished: true,
    createdAt: 1734400004000,
  },
  {
    id: "starter-bag",
    name: "Bolso estructurado coñac",
    category: "Bolsos",
    imageUrl: "/src/assets/images/garment_cognac_bag_1797544366767.jpg",
    isAiPolished: true,
    createdAt: 1734400005000,
  },
  {
    id: "starter-scarf",
    name: "Pañuelo de seda geométrico",
    category: "Complementos",
    imageUrl: "/src/assets/images/garment_silk_scarf_1797544366452.jpg",
    isAiPolished: true,
    createdAt: 1734400006000,
  },
];

const STARTER_OUTFITS: OutfitItem[] = [
  {
    id: "starter-outfit-1",
    name: "Entretiempo Clásico",
    collectionName: "Esenciales de Otoño",
    garmentIds: [
      "starter-trench",
      "starter-top",
      "starter-trousers",
      "starter-loafers",
      "starter-bag",
      "starter-scarf",
    ],
    createdAt: 1734400010000,
  },
];

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_GARMENTS)) {
        db.createObjectStore(STORE_GARMENTS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_OUTFITS)) {
        db.createObjectStore(STORE_OUTFITS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function txPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadWardrobeData(): Promise<{
  garments: GarmentItem[];
  outfits: OutfitItem[];
}> {
  const db = await openDatabase();

  const metaTx = db.transaction(STORE_META, "readonly");
  const seeded = await txPromise(
    metaTx.objectStore(STORE_META).get("seeded_v1")
  );

  if (!seeded) {
    const writeTx = db.transaction(
      [STORE_GARMENTS, STORE_OUTFITS, STORE_META],
      "readwrite"
    );
    const garmentStore = writeTx.objectStore(STORE_GARMENTS);
    const outfitStore = writeTx.objectStore(STORE_OUTFITS);
    const metaStore = writeTx.objectStore(STORE_META);

    for (const item of STARTER_GARMENTS) {
      garmentStore.put(item);
    }
    for (const outfit of STARTER_OUTFITS) {
      outfitStore.put(outfit);
    }
    metaStore.put({ key: "seeded_v1", value: true });

    await new Promise<void>((resolve, reject) => {
      writeTx.oncomplete = () => resolve();
      writeTx.onerror = () => reject(writeTx.error);
    });
  }

  const readTx = db.transaction([STORE_GARMENTS, STORE_OUTFITS], "readonly");
  const garments = await txPromise<GarmentItem[]>(
    readTx.objectStore(STORE_GARMENTS).getAll()
  );
  const outfits = await txPromise<OutfitItem[]>(
    readTx.objectStore(STORE_OUTFITS).getAll()
  );

  garments.sort((a, b) => b.createdAt - a.createdAt);
  outfits.sort((a, b) => b.createdAt - a.createdAt);

  return { garments, outfits };
}

export async function saveGarment(item: GarmentItem): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_GARMENTS, "readwrite");
  tx.objectStore(STORE_GARMENTS).put(item);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteGarment(id: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction([STORE_GARMENTS, STORE_OUTFITS], "readwrite");
  tx.objectStore(STORE_GARMENTS).delete(id);

  const outfits = await txPromise<OutfitItem[]>(
    tx.objectStore(STORE_OUTFITS).getAll()
  );
  for (const outfit of outfits) {
    if (outfit.garmentIds.includes(id)) {
      tx.objectStore(STORE_OUTFITS).put({
        ...outfit,
        garmentIds: outfit.garmentIds.filter((gid) => gid !== id),
      });
    }
  }

  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveOutfit(outfit: OutfitItem): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_OUTFITS, "readwrite");
  tx.objectStore(STORE_OUTFITS).put(outfit);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteOutfit(id: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_OUTFITS, "readwrite");
  tx.objectStore(STORE_OUTFITS).delete(id);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
