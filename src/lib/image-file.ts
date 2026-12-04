export type ImageFileKind = "jpeg" | "png" | "gif" | "webp" | "avif" | "heic" | "unknown";

function ascii(bytes: Uint8Array, start: number, end: number): string {
  return String.fromCharCode(...bytes.slice(start, end));
}

/** Detecta o formato pelos bytes, sem confiar no nome ou MIME informado pelo WebView. */
export function detectImageFileKind(bytes: Uint8Array): ImageFileKind {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return "jpeg";
  if (bytes.length >= 8 && ascii(bytes, 0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  if (bytes.length >= 6 && ["GIF87a", "GIF89a"].includes(ascii(bytes, 0, 6))) return "gif";
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP")
    return "webp";
  if (bytes.length >= 12 && ascii(bytes, 4, 8) === "ftyp") {
    const brands = ascii(bytes, 8, Math.min(bytes.length, 64));
    if (/avif|avis/.test(brands)) return "avif";
    if (/heic|heix|hevc|hevx|heim|heis|hevm|hevs|mif1|msf1/.test(brands)) return "heic";
  }
  return "unknown";
}

export function imageMimeType(kind: Exclude<ImageFileKind, "unknown">): string {
  return kind === "jpeg" ? "image/jpeg" : `image/${kind}`;
}

export function unsupportedImageMessage(kind: ImageFileKind): string {
  if (kind === "heic")
    return "Esta foto está em HEIC/HEIF e seu aparelho não conseguiu convertê-la. Escolha uma foto em JPG ou PNG ou exporte a imagem como JPG.";
  if (kind === "avif")
    return "Esta foto AVIF não pôde ser aberta neste aparelho. Escolha uma foto em JPG ou PNG.";
  return "Não reconhecemos uma imagem válida. Escolha uma foto em JPG ou PNG.";
}
