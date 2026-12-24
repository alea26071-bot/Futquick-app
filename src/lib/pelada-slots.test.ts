import { test } from "node:test";
import assert from "node:assert/strict";
import { capacityForExtraPlayers, extraPlayersFor, remainingSlots } from "./pelada-utils";

test("11 jogadores faltando = capacidade de 12 (responsável + 11)", () => {
  assert.equal(capacityForExtraPlayers(11), 12);
  assert.equal(extraPlayersFor(12), 11);
});

test("responsável não consome vaga adicional: jogo novo mostra 11", () => {
  assert.equal(remainingSlots(12, 1), 11);
});

test("cada entrada confirmada reduz uma vaga: 10, depois 9", () => {
  assert.equal(remainingSlots(12, 2), 10);
  assert.equal(remainingSlots(12, 3), 9);
});

test("capacidade atingida = zero vagas (pelada completa), nunca negativo", () => {
  assert.equal(remainingSlots(12, 12), 0);
  assert.equal(remainingSlots(12, 13), 0);
});

test("saída devolve a vaga", () => {
  assert.equal(remainingSlots(12, 12 - 1), 1);
});
