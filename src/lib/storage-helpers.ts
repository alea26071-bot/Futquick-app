import { supabase } from "@/integrations/supabase/client";
import { moderateImage } from "@/lib/moderation.functions";
import { photoQualityFor } from "@/lib/photo-quality";
import {
  detectImageFileKind,
  imageMimeType,
  unsupportedImageMessage,
  type ImageFileKind,
} from "@/lib/image-file";

const SIGNED_URL_TTL = 60 * 60 * 24 * 365; // 1 year

type DecodedImage = {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
};

async function decodeWithImageElement(blob: Blob): Promise<DecodedImage> {
  return await new Promise<DecodedImage>((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(blob);
    const cleanup = () => URL.revokeObjectURL(url);
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        cleanup();
        reject(new Error("Imagem vazia"));
        return;
      }
      resolve({ source: image, width: image.naturalWidth, height: image.naturalHeight, cleanup });
    };
    image.onerror = () => {
      cleanup();
      reject(new Error("Imagem não decodificada"));
    };
    image.src = url;
  });
}

async function decodeImage(blob: Blob): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(blob);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Alguns WebViews só decodificam determinados formatos pelo elemento <img>.
    }
  }
  return await decodeWithImageElement(blob);
}

async function fileToJpegBlob(file: File, maxDim = 1200, quality = 0.85): Promise<Blob> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind: ImageFileKind = detectImageFileKind(bytes);
  if (kind === "unknown") throw new Error(unsupportedImageMessage(kind));

  const typedBlob = new Blob([bytes], { type: imageMimeType(kind) });
  let decoded: DecodedImage;
  try {
    decoded = await decodeImage(typedBlob);
  } catch {
    throw new Error(unsupportedImageMessage(kind));
  }

  try {
    const scale = Math.min(1, maxDim / Math.max(decoded.width, decoded.height));
    const width = Math.max(1, Math.round(decoded.width * scale));
    const height = Math.max(1, Math.round(decoded.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Não foi possível preparar a imagem. Tente outra foto.");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(decoded.source, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error("Não foi possível converter a foto para JPEG.")),
        "image/jpeg",
        quality,
      );
    });
  } finally {
    decoded.cleanup();
  }
}

async function assertImageLoads(url: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const image = new Image();
    const timeout = window.setTimeout(() => {
      image.src = "";
      reject(new Error("A foto enviada não pôde ser aberta. Tente outra imagem."));
    }, 15000);
    image.onload = () => {
      window.clearTimeout(timeout);
      if (image.naturalWidth > 0 && image.naturalHeight > 0) resolve();
      else reject(new Error("A foto enviada está vazia. Tente outra imagem."));
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error("A foto enviada não pôde ser aberta. Tente outra imagem."));
    };
    image.src = url;
  });
}

export async function uploadUserPhoto(
  bucket: "avatars" | "peladas" | "chat",
  userId: string,
  file: File,
  keyHint?: string,
): Promise<string> {
  const path = await uploadUserPhotoPath(bucket, userId, file, keyHint);
  const { data, error: signErr } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, bucket === "chat" ? 300 : SIGNED_URL_TTL);
  if (signErr || !data?.signedUrl)
    throw new Error("Não foi possível abrir a foto enviada. Tente novamente.");
  try {
    await assertImageLoads(data.signedUrl);
  } catch (error) {
    await supabase.storage.from(bucket).remove([path]);
    throw error;
  }
  return data.signedUrl;
}

export async function uploadUserPhotoPath(
  bucket: "avatars" | "peladas" | "chat",
  userId: string,
  file: File,
  keyHint?: string,
): Promise<string> {
  const { maxDimension, quality } = photoQualityFor(bucket, keyHint);
  // Nunca enviamos o original como fallback: ele poderia ficar cinza/ilegível no app.
  const blob = await fileToJpegBlob(file, maxDimension, quality);
  const path = `${userId}/${keyHint ?? "img"}-${Date.now()}.jpg`;
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    upsert: true,
    contentType: "image/jpeg",
    cacheControl: "3600",
  });
  if (error) throw new Error("Não foi possível enviar a foto. Tente outra imagem.");

  // Moderação automática: recusa nudez, conteúdo sexual, violência ou ofensas.
  let verdict: { allowed: boolean; reason?: string } = { allowed: true };
  try {
    verdict = await moderateImage({ data: { bucket, path } });
  } catch (e) {
    console.error("[uploadUserPhoto] moderação indisponível", e);
  }
  if (!verdict.allowed) {
    throw new Error(verdict.reason || "Esta imagem não segue as diretrizes do Futquick.");
  }

  return path;
}
