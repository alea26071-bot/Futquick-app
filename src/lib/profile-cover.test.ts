import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProfileCoverPaths, moveCoverPhoto, validateCoverSelection, buildCoverImages } from "./profile-cover";

test("permite zero, uma ou duas fotos adicionais à principal", () => {
  for (let count = 0; count <= 2; count++) {
    const paths = Array.from({ length: count }, (_, i) => `owner/cover-${i}.jpg`);
    assert.deepEqual(validateProfileCoverPaths(paths, "owner"), paths);
  }
});
test("recusa três fotos adicionais, pois a principal completa o máximo de três", () => {
  assert.throws(() => validateProfileCoverPaths([0, 1, 2].map(i => `owner/cover-${i}.jpg`), "owner"));
});
test("recusa fotos de outro usuário", () => {
  assert.throws(() => validateProfileCoverPaths(["other/cover-1.jpg"], "owner"));
});
test("recusa caminhos inválidos ou repetidos", () => {
  for (const paths of [["owner/cover-../file"], ["owner/avatar.jpg"], ["owner/cover-1.jpg", "owner/cover-1.jpg"]]) {
    assert.throws(() => validateProfileCoverPaths(paths, "owner"));
  }
});
test("avatar é sempre a primeira capa e acompanha sua substituição", () => {
  assert.deepEqual(buildCoverImages("avatar-antigo", ["capa-1", "capa-2"]), ["avatar-antigo", "capa-1", "capa-2"]);
  assert.deepEqual(buildCoverImages("avatar-novo", ["capa-1", "capa-2"]), ["avatar-novo", "capa-1", "capa-2"]);
});
test("falha de uma URL não esconde as demais imagens válidas", () => {
  assert.deepEqual(buildCoverImages("avatar", ["capa-1", "capa-2"], ["avatar"]), ["capa-1", "capa-2"]);
});
test("no máximo duas adicionais entram depois da principal", () => {
  assert.deepEqual(buildCoverImages("avatar", ["capa-1", "capa-2", "legada"]), ["avatar", "capa-1", "capa-2"]);
});

test("reorganização preserva todas as fotos e a ordem escolhida", () => {
  assert.deepEqual(moveCoverPhoto(["a", "b", "c"], 2, -1), ["a", "c", "b"]);
  assert.deepEqual(moveCoverPhoto(["a", "b"], 0, 1), ["b", "a"]);
});

test("permite selecionar duas fotos adicionais juntas mantendo a ordem", () => {
  const files = ["a", "b"].map(name => ({ name, type: "image/jpeg" }));
  assert.deepEqual(validateCoverSelection(files, 1, null), files);
});
test("conta a foto principal e não descarta seleção excedente silenciosamente", () => {
  const file = { type: "image/jpeg" };
  assert.deepEqual(validateCoverSelection([file], 2, null), [file]);
  assert.throws(() => validateCoverSelection([file, file], 2, null));
  assert.throws(() => validateCoverSelection([file], 3, null));
});
test("substituição aceita somente uma foto", () => {
  const file = { type: "image/png" };
  assert.deepEqual(validateCoverSelection([file], 3, 0), [file]);
  assert.throws(() => validateCoverSelection([file, file], 3, 0));
});
test("recusa lote com arquivo que não seja imagem", () => {
  assert.throws(() => validateCoverSelection([{ type: "image/jpeg" }, { type: "application/pdf" }], 0, null));
});