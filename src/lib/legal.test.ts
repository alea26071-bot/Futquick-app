import { test } from "node:test";
import assert from "node:assert/strict";
import { canFinishWithLegal, isLegalDraft, isLegalTestEnvironment, TERMS_VERSION, PRIVACY_VERSION, RESPONSIBLE_1, RESPONSIBLE_2, PRIVACY_EMAIL, LEGAL_PENDING } from "./legal";

const ok = { accepted: true, draft: false, testEnv: false };
test("versões vigentes 1.1", () => { assert.equal(TERMS_VERSION, "1.1"); assert.equal(PRIVACY_VERSION, "1.1"); });
test("exige checkbox marcado", () => assert.equal(canFinishWithLegal({ ...ok, accepted: false }), false));
test("checkbox basta, sem exigir abrir os documentos", () => {
  assert.equal(canFinishWithLegal(ok), true);
});
test("rascunho bloqueia produção e libera preview", () => {
  assert.equal(canFinishWithLegal({ ...ok, draft: true }), false);
  assert.equal(canFinishWithLegal({ ...ok, draft: true, testEnv: true }), true);
});
test("rascunho enquanto houver pendência", () => {
  assert.equal(isLegalDraft(), false);
  assert.equal(isLegalDraft({ responsibleNamesFilled: true, privacyEmailFilled: true, legalTextsReviewed: true, minorsPolicyConfirmed: false }), true);
  assert.equal(isLegalDraft({ responsibleNamesFilled: true, privacyEmailFilled: true, legalTextsReviewed: false, minorsPolicyConfirmed: true }), true);
  assert.equal(isLegalDraft({ responsibleNamesFilled: true, privacyEmailFilled: true, legalTextsReviewed: true, minorsPolicyConfirmed: true }), false);
});
test("responsáveis e e-mail confirmados, documentos liberados", () => {
  assert.equal(RESPONSIBLE_1, "Eugenio Gomes Teixeira Filho");
  assert.equal(RESPONSIBLE_2, "Pedro Augusto de Souza Duarte");
  assert.equal(PRIVACY_EMAIL, "futquick.oficial@gmail.com");
  assert.equal(LEGAL_PENDING.minorsPolicyConfirmed, true);
});
test("ambientes", () => {
  assert.equal(isLegalTestEnvironment("futquick-app.lovable.app"), false);
  assert.equal(isLegalTestEnvironment("id-preview--abc.lovable.app"), true);
  assert.equal(isLegalTestEnvironment("localhost"), true);
});

import { TERMS_DOC, PRIVACY_DOC } from "./legal";
const docText = (d: typeof TERMS_DOC) => d.sections.flatMap((s) => [s.title, ...s.body]).join("\n");
test("documentos únicos (app e páginas públicas) sem marcadores internos e na versão vigente", () => {
  for (const doc of [TERMS_DOC, PRIVACY_DOC]) assert.equal(/A CONFIRMAR|PENDENTE|RASCUNHO/.test(docText(doc)), false);
  assert.equal(TERMS_DOC.version, TERMS_VERSION);
  assert.equal(PRIVACY_DOC.version, PRIVACY_VERSION);
  for (const required of [RESPONSIBLE_1, RESPONSIBLE_2, PRIVACY_EMAIL]) assert.ok(docText(PRIVACY_DOC).includes(required));
});
test("idade mínima de 13 anos mantida e sem declarar consentimento parental", () => {
  assert.ok(docText(PRIVACY_DOC).includes("13 anos ou mais"));
  assert.ok(docText(TERMS_DOC).includes("13 anos ou mais"));
  assert.ok(docText(PRIVACY_DOC).includes("não possui, nesta versão, mecanismo de autorização ou consentimento"));
});
