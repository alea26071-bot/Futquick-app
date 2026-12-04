import { test } from "node:test";
import assert from "node:assert/strict";
import { EXISTING_PHONE_MESSAGE, isExistingPhoneSignup } from "./auth-signup";

test("detecta telefone existente quando o Auth retorna usuário sem identities", () => {
  assert.equal(isExistingPhoneSignup({ data: { user: { identities: [] } }, error: null }), true);
});

test("detecta erros usuais de conta já registrada", () => {
  assert.equal(isExistingPhoneSignup({ error: { code: "user_already_exists" } }), true);
  assert.equal(isExistingPhoneSignup({ error: { message: "User already registered" } }), true);
  assert.equal(isExistingPhoneSignup({ error: { message: "duplicate key value" } }), true);
});

test("não confunde cadastro novo ou outro erro com telefone existente", () => {
  assert.equal(isExistingPhoneSignup({ data: { user: { identities: [{}] } }, error: null }), false);
  assert.equal(isExistingPhoneSignup({ error: { message: "Network request failed" } }), false);
  assert.equal(isExistingPhoneSignup({ error: { code: "weak_password", status: 422 } }), false);
});

test("mensagem orienta entrar com telefone e PIN", () => {
  assert.equal(
    EXISTING_PHONE_MESSAGE,
    "Este telefone já tem uma conta. Entre com seu telefone e PIN.",
  );
});
