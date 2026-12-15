// cli.test.ts — o bin/ara732 de verdade: demo determinística,
// catálogo, busca, gráfico, versão e ajuda. Nada aqui sonda rede
// (o comando sondar real fica fora dos testes; a sonda é coberta
// com mock e servidor efêmero em sonda.test.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));

function rodar(...args: string[]): string {
  return execFileSync("./bin/ara732", args, { cwd: RAIZ, encoding: "utf8" });
}

test("--version e --help", () => {
  assert.match(rodar("--version"), /ara732-central-de-engenharia 1\.0\.0/);
  const ajuda = rodar("--help");
  assert.match(ajuda, /Central de Engenharia/);
  assert.match(ajuda, /sondar/);
  assert.match(ajuda, /127\.0\.0\.1:7000–7310/);
});

test("demo é determinística byte a byte e offline", () => {
  const a = rodar("demo");
  assert.equal(a, rodar("demo"));
  assert.match(a, /32 agentes, do 700 ao 731/);
  assert.match(a, /Categorias: 9/);
  assert.match(a, /sem sondar rede/);
  const json = JSON.parse(rodar("demo", "--json")) as {
    estatisticas: { total: number; portaCentral: number };
    sequenciaCompleta: boolean;
  };
  assert.equal(json.estatisticas.total, 32);
  assert.equal(json.estatisticas.portaCentral, 7320);
  assert.equal(json.sequenciaCompleta, true);
});

test("catalogo lista os 32 e filtra por linguagem/categoria", () => {
  const saida = rodar("catalogo");
  assert.match(saida, /^700 · Publicação Segura · TypeScript · 127\.0\.0\.1:7000/m);
  assert.match(saida, /^731 · Qualidade de Dados · Go · 127\.0\.0\.1:7310/m);
  assert.match(saida, /— 32 agente\(s\) no painel/);
  assert.match(rodar("catalogo", "--linguagem", "Rust"), /— 8 agente\(s\) no painel/);
  assert.match(
    rodar("catalogo", "--categoria", "Testes & Qualidade"),
    /— 7 agente\(s\) no painel/,
  );
  const json = JSON.parse(rodar("catalogo", "--json")) as { total: number };
  assert.equal(json.total, 32);
});

test("buscar acha pelo termo, sem acento", () => {
  assert.match(rodar("buscar", "cobertura"), /705 · Cobertura Viva/);
  assert.match(rodar("buscar", "publicacao"), /700 · Publicação Segura/);
});

test("grafico imprime o SVG versionado, byte a byte", () => {
  const svg = rodar("grafico");
  assert.equal(svg, rodar("grafico"));
  assert.equal(svg, readFileSync(`${RAIZ}assets/grafico.svg`, "utf8"));
});

test("comando desconhecido sai com código 2", () => {
  assert.throws(
    () => rodar("explodir"),
    (erro: unknown) => (erro as { status?: number }).status === 2,
  );
});
