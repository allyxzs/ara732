// servidor.test.ts — API em 127.0.0.1, porta efêmera, sonda mockada:
// nenhum agente 7xx precisa estar no ar para os testes passarem.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { sondarCatalogo } from "../src/sonda.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor({
    sondar: () =>
      sondarCatalogo(undefined, {
        conectar: async (porta) => porta === 7000 || porta === 7310,
      }),
  });
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("GET / serve a sala de controle com o painel sinóptico, sem CDN", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /Central de Engenharia/);
  assert.match(html, /painel sinóptico/);
  assert.match(html, /SONDAR BARRAMENTO/);
  assert.equal((html.match(/class="modulo"/g) ?? []).length, 32);
  assert.match(html, /data-numero="700"/);
  assert.match(html, /data-numero="731"/);
  assert.doesNotMatch(html, /https?:\/\/(?!127\.0\.0\.1)/);
});

test("GET /api/health identifica a central e a porta 7320", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  const dados = (await r.json()) as Record<string, unknown>;
  assert.equal(dados.ok, true);
  assert.equal(dados.agente, "ara732-central-de-engenharia");
  assert.equal(dados.porta, 7320);
  assert.equal(dados.agentes, 32);
});

test("GET /api/catalogo traz os 32 agentes e as estatísticas", async () => {
  const r = await fetch(`${base}/api/catalogo`);
  assert.equal(r.status, 200);
  const dados = (await r.json()) as {
    total: number;
    agentes: Array<{ numero: number; nome: string; porta: number }>;
    estatisticas: { categorias: number; porLinguagem: Record<string, number> };
  };
  assert.equal(dados.total, 32);
  assert.equal(dados.agentes[0].numero, 700);
  assert.equal(dados.agentes[31].numero, 731);
  assert.equal(dados.agentes[31].porta, 7310);
  assert.equal(dados.estatisticas.categorias, 9);
  assert.equal(dados.estatisticas.porLinguagem.Go, 8);
});

test("GET /api/sondar devolve o resumo da sonda (mock: 2 online)", async () => {
  const r = await fetch(`${base}/api/sondar`);
  assert.equal(r.status, 200);
  const dados = (await r.json()) as {
    ok: boolean;
    total: number;
    online: number;
    offline: number;
    resultados: Array<{ numero: number; online: boolean }>;
  };
  assert.equal(dados.ok, true);
  assert.equal(dados.total, 32);
  assert.equal(dados.online, 2);
  assert.equal(dados.offline, 30);
  assert.deepEqual(
    dados.resultados.filter((x) => x.online).map((x) => x.numero),
    [700, 731],
  );
});

test("rota desconhecida dá 404 e método errado dá 405", async () => {
  assert.equal((await fetch(`${base}/api/nada`)).status, 404);
  assert.equal((await fetch(`${base}/api/health`, { method: "POST" })).status, 405);
  assert.equal((await fetch(`${base}/api/sondar`, { method: "DELETE" })).status, 405);
});
