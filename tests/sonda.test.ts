// sonda.test.ts — TCP só em 127.0.0.1: servidor efêmero local para o
// online, porta fechada para o offline e mock para o catálogo inteiro
// (sem depender de nenhum agente 7xx no ar).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:net";
import type { AddressInfo } from "node:net";
import { relatorioSonda, sondarCatalogo, sondarPorta } from "../src/sonda.ts";
import { CATALOGO } from "../src/catalogo.ts";

test("sondarPorta detecta servidor local efêmero como online", async () => {
  const servidor = createServer((socket) => socket.end());
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const porta = (servidor.address() as AddressInfo).port;
  try {
    assert.equal(await sondarPorta(porta, 500), true);
  } finally {
    await new Promise<void>((resolve) => servidor.close(() => resolve()));
  }
  // Fechado o servidor, a mesma porta volta a estar offline.
  assert.equal(await sondarPorta(porta, 500), false);
});

test("sondarPorta rejeita porta e timeout inválidos", async () => {
  await assert.rejects(() => sondarPorta(0), /porta inválida/);
  await assert.rejects(() => sondarPorta(70000), /porta inválida/);
  await assert.rejects(() => sondarPorta(7000, 0), /timeout inválido/);
});

test("sondarCatalogo com mock resume online/offline dos 32", async () => {
  const noAr = new Set([7000, 7030, 7310]);
  const resumo = await sondarCatalogo(CATALOGO, {
    conectar: async (porta) => noAr.has(porta),
  });
  assert.equal(resumo.total, 32);
  assert.equal(resumo.online, 3);
  assert.equal(resumo.offline, 29);
  const online = resumo.resultados.filter((r) => r.online).map((r) => r.numero);
  assert.deepEqual(online, [700, 703, 731]);
  for (const r of resumo.resultados) {
    assert.equal(r.porta, r.numero * 10);
    if (!r.online) assert.equal(r.latenciaMs, null);
  }
  const relatorio = relatorioSonda(resumo);
  assert.match(relatorio, /3\/32 agentes online \(29 offline\), só 127\.0\.0\.1/);
  assert.match(relatorio, /● online\s+700 Publicação Segura — 127\.0\.0\.1:7000/);
  assert.match(relatorio, /○ offline\s+701 Auto Tester — 127\.0\.0\.1:7010/);
});

test("sondarCatalogo trata erro do conector como offline", async () => {
  const resumo = await sondarCatalogo(CATALOGO.slice(0, 2), {
    conectar: async () => {
      throw new Error("recusado");
    },
  });
  assert.deepEqual(
    { total: resumo.total, online: resumo.online, offline: resumo.offline },
    { total: 2, online: 0, offline: 2 },
  );
});
