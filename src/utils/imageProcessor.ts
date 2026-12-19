function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo cargar la imagen."));
    img.src = src;
  });
}

export async function fileToResizedPayload(file: File): Promise<{
  sourceDataUrl: string;
  aiBase64: string;
  mimeType: string;
}> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Error leyendo el archivo."));
    reader.readAsDataURL(file);
  });

  const img = await loadImageElement(rawUrl);

  const maxWork = 1400;
  const workScale = Math.min(1, maxWork / Math.max(img.width, img.height));
  const workW = Math.max(1, Math.round(img.width * workScale));
  const workH = Math.max(1, Math.round(img.height * workScale));
  const workCanvas = document.createElement("canvas");
  workCanvas.width = workW;
  workCanvas.height = workH;
  const workCtx = workCanvas.getContext("2d")!;
  workCtx.drawImage(img, 0, 0, workW, workH);
  const sourceDataUrl = workCanvas.toDataURL("image/jpeg", 0.92);

  const maxAi = 1024;
  const aiScale = Math.min(1, maxAi / Math.max(img.width, img.height));
  const aiW = Math.max(1, Math.round(img.width * aiScale));
  const aiH = Math.max(1, Math.round(img.height * aiScale));
  const aiCanvas = document.createElement("canvas");
  aiCanvas.width = aiW;
  aiCanvas.height = aiH;
  const aiCtx = aiCanvas.getContext("2d")!;
  aiCtx.drawImage(img, 0, 0, aiW, aiH);
  const aiDataUrl = aiCanvas.toDataURL("image/jpeg", 0.88);

  return {
    sourceDataUrl,
    aiBase64: aiDataUrl.replace(/^data:[^;]+;base64,/, ""),
    mimeType: "image/jpeg",
  };
}

/**
 * Ensures the AI-generated catalog image fits a crisp 900x1200 (3:4) pure-white
 * JPEG frame so IndexedDB storage stays fast and lightweight.
 */
export async function normalizeCatalogImage(dataUrl: string): Promise<string> {
  const img = await loadImageElement(dataUrl);
  const outW = 900;
  const outH = 1200;
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, outW, outH);

  const scale = Math.min(outW / img.width, outH / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = (outW - drawW) / 2;
  const drawY = (outH - drawH) / 2;

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  return canvas.toDataURL("image/jpeg", 0.92);
}
