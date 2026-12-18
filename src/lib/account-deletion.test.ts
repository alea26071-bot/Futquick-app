import { test } from "node:test";
import assert from "node:assert/strict";
import { deleteAccountInput, isDeleteConfirmation, runAccountDeletion, type AccountDeletionDeps } from "./account-deletion";

const ME = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

function fake(overrides: Partial<AccountDeletionDeps> = {}) {
  const log: string[] = [];
  let exists = true;
  const deps: AccountDeletionDeps = {
    listFiles: async (bucket, id) => bucket === "peladas"
      ? [`${id}/capa-1.jpg`, `${id}/capa-transferida.jpg`, `${OTHER}/capa.jpg`]
      : [`${id}/${bucket}-1.jpg`],
    sharedFiles: async (id) => new Set([`${id}/capa-transferida.jpg`]),
    removeFiles: async (bucket, paths) => { log.push(`remove:${bucket}:${paths.join(",")}`); },
    deleteData: async (id) => { log.push(`delete:${id}`); exists = false; },
    accountExists: async () => exists,
    ...overrides,
  };
  return { deps, log };
}

test("confirmação exige a palavra EXCLUIR", () => {
  assert.equal(isDeleteConfirmation("EXCLUIR"), true);
  assert.equal(isDeleteConfirmation(" excluir "), true);
  for (const wrong of ["", "sim", "EXCLUI", "EXCLUIR conta"]) assert.equal(isDeleteConfirmation(wrong), false);
  assert.equal(deleteAccountInput.safeParse({ confirmation: "ok" }).success, false);
  assert.equal(deleteAccountInput.safeParse({ confirmation: "EXCLUIR" }).success, true);
});

test("cliente não pode indicar outra conta: identificador de usuário é recusado", () => {
  assert.equal(deleteAccountInput.safeParse({ confirmation: "EXCLUIR", userId: OTHER }).success, false);
  assert.equal(deleteAccountInput.safeParse({ confirmation: "EXCLUIR", user_id: OTHER }).success, false);
});

test("apaga só arquivos da própria pasta, preserva capas de jogos de terceiros e remove dados depois", async () => {
  const { deps, log } = fake();
  await runAccountDeletion(deps, ME);
  assert.deepEqual(log, [
    `remove:avatars:${ME}/avatars-1.jpg`,
    `remove:peladas:${ME}/capa-1.jpg`,
    `remove:chat:${ME}/chat-1.jpg`,
    `delete:${ME}`,
  ]);
});

test("falha nos arquivos mantém a conta: dados e login não são tocados", async () => {
  const { deps, log } = fake({ removeFiles: async () => { throw new Error("storage"); } });
  await assert.rejects(runAccountDeletion(deps, ME));
  assert.equal(log.some((l) => l.startsWith("delete:")), false);
});

test("falha ao apagar dados é propagada, sem declarar sucesso", async () => {
  const { deps } = fake({ deleteData: async () => { throw new Error("db"); } });
  await assert.rejects(runAccountDeletion(deps, ME));
});

test("não declara sucesso se o login ainda existir", async () => {
  const { deps } = fake({ deleteData: async () => undefined });
  await assert.rejects(runAccountDeletion(deps, ME), /não foi excluída/);
});

test("identificador inválido é recusado antes de qualquer ação", async () => {
  const { deps, log } = fake();
  await assert.rejects(runAccountDeletion(deps, "../outra"));
  assert.equal(log.length, 0);
});
