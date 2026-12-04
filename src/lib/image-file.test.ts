import { test } from "node:test";
import assert from "node:assert/strict";
import { detectImageFileKind, imageMimeType, unsupportedImageMessage } from "./image-file";

const bytes = (text: string) => new TextEncoder().encode(text);

test("reconhece JPEG mesmo sem MIME do WebView", () => {
  assert.equal(detectImageFileKind(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0])), "jpeg");
  assert.equal(imageMimeType("jpeg"), "image/jpeg");
});

test("reconhece PNG, GIF e WebP pelos bytes", () => {
  assert.equal(
    detectImageFileKind(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "png",
  );
  assert.equal(detectImageFileKind(bytes("GIF89a")), "gif");
  assert.equal(detectImageFileKind(bytes("RIFF1234WEBP")), "webp");
});

test("distingue AVIF e HEIC para mensagens de fallback", () => {
  assert.equal(detectImageFileKind(bytes("....ftypavif....")), "avif");
  assert.equal(detectImageFileKind(bytes("....ftypheic....")), "heic");
  assert.match(unsupportedImageMessage("heic"), /JPG ou PNG/);
});

test("recusa conteúdo que não é imagem", () => {
  assert.equal(detectImageFileKind(bytes("%PDF-1.7")), "unknown");
});
