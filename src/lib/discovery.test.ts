import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DISCOVERY_PAGE_SIZE,
  discoveryRpcArgs,
  fetchAllDiscoveryPages,
} from "./discovery";

test("descoberta pagina pela RPC que aplica o raio salvo, sem raio ou teto paralelo", () => {
  assert.deepEqual(discoveryRpcArgs({}, 0), {
    _offset: 0,
    _limit: 100,
    _free: false,
    _sports: [],
    _five_km: false,
  });
  assert.deepEqual(
    discoveryRpcArgs({ before: "2026-11-29T23:59:59.999Z", free: true, sports: ["futsal"], fiveKm: true }, 100),
    {
      _offset: 100,
      _limit: 100,
      _before: "2026-11-29T23:59:59.999Z",
      _free: true,
      _sports: ["futsal"],
      _five_km: true,
    },
  );
});

test("mapa carrega todas as páginas elegíveis, inclusive mais de 200 jogos", async () => {
  const all = Array.from({ length: 205 }, (_, id) => ({ id }));
  const offsets: number[] = [];
  const result = await fetchAllDiscoveryPages(async (offset, limit) => {
    assert.equal(limit, DISCOVERY_PAGE_SIZE);
    offsets.push(offset);
    return all.slice(offset, offset + limit);
  });
  assert.deepEqual(offsets, [0, 100, 200]);
  assert.equal(result.length, 205);
  assert.deepEqual(result.at(-1), { id: 204 });
});

test("paginação termina somente na página parcial, sem descartar seus itens", async () => {
  const all = Array.from({ length: 137 }, (_, id) => id);
  let calls = 0;
  const result = await fetchAllDiscoveryPages(async (offset, limit) => {
    calls++;
    return all.slice(offset, offset + limit);
  });
  assert.equal(calls, 2);
  assert.deepEqual(result, all);
});
