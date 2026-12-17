import { test } from "node:test";
import assert from "node:assert/strict";
import { PUBLIC_PRIVACY_DOC } from "./privacy-public";
import { PRIVACY_EMAIL, PRIVACY_VERSION, RESPONSIBLE_1, RESPONSIBLE_2 } from "./legal";

const text = PUBLIC_PRIVACY_DOC.sections.flatMap((s) => [s.title, ...s.body]).join("\n");

test("política pública não expõe marcadores internos e mantém versão, responsáveis e contato", () => {
  assert.equal(/A CONFIRMAR|PENDENTE|RASCUNHO/.test(text), false);
  assert.equal(PUBLIC_PRIVACY_DOC.version, PRIVACY_VERSION);
  for (const required of [RESPONSIBLE_1, RESPONSIBLE_2, PRIVACY_EMAIL]) assert.ok(text.includes(required));
});

test("política pública mantém idade mínima de 13 anos e não declara consentimento parental", () => {
  assert.ok(text.includes("13 anos ou mais"));
  assert.ok(text.includes("não possui, nesta versão, mecanismo de autorização ou consentimento"));
});
