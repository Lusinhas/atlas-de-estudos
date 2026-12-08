export interface SquareImage {
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

const formats = new Set(["image/png", "image/jpeg", "image/webp"]);
const sourceLimit = 16 * 1024 * 1024;
const smallest = 192;
const largest = 512;
const byteLimit = 512 * 1024;

export async function squareImage(file: File): Promise<SquareImage> {
  if (!formats.has(file.type) || file.size > sourceLimit) {
    throw new Error("Escolha uma imagem PNG, JPEG ou WebP com até 16 MB.");
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Não foi possível abrir esta imagem. Escolha outro arquivo.");
  });

  try {
    return await encode(bitmap);
  } finally {
    bitmap.close();
  }
}

export function squareSizes(side: number) {
  const first = Math.min(side, largest);
  const steps = [384, 256, smallest].filter((size) => size < first);

  return first < smallest ? [] : [first, ...steps];
}

export function blobBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result).split(",", 2)[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function encode(bitmap: ImageBitmap): Promise<SquareImage> {
  const sizes = squareSizes(Math.min(bitmap.width, bitmap.height));

  if (!sizes.length) {
    throw new Error("Use uma imagem com pelo menos 192 px de largura e de altura.");
  }

  for (const size of sizes) {
    const blob = await render(bitmap, size);

    if (blob.size <= byteLimit) {
      return { blob, url: URL.createObjectURL(blob), width: size, height: size };
    }
  }

  throw new Error(
    "A imagem continua acima de 512 KB. Escolha um arquivo mais simples.",
  );
}

function render(bitmap: ImageBitmap, size: number) {
  const canvas = new OffscreenCanvas(size, size);
  const context = canvas.getContext("2d");
  const side = Math.min(bitmap.width, bitmap.height);
  const left = (bitmap.width - side) / 2;
  const top = (bitmap.height - side) / 2;

  if (!context) {
    throw new Error("Este navegador não consegue preparar a imagem.");
  }

  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, left, top, side, side, 0, 0, size, size);

  return canvas.convertToBlob({ type: "image/png" });
}
