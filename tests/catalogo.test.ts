// catalogo.test.ts — os 32 módulos do painel: sequência, portas,
// ciclo de linguagens, categorias, busca e o exemplo versionado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  agentePorNumero,
  buscar,
  CATALOGO,
  estatisticas,
  filtrar,
} from "../src/catalogo.ts";
import { executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("catálogo tem 32 agentes, sequência 700–731 sem buraco", () => {
  assert.equal(CATALOGO.length, 32);
  CATALOGO.forEach((agente, i) => assert.equal(agente.numero, 700 + i));
  assert.equal(CATALOGO[0].nome, "Publicação Segura");
  assert.equal(CATALOGO[1].nome, "Auto Tester");
  assert.equal(CATALOGO[2].nome, "Web Performance");
  assert.equal(CATALOGO[31].nome, "Qualidade de Dados");
});

test("nomes e funções de 703–731 são os da descrição dos repositórios", () => {
  const esperado: Record<number, [string, string]> = {
    703: ["Code Reviewer", "revisão de código com contexto e sugestões claras"],
    705: ["Cobertura Viva", "onde testes realmente chegam"],
    706: ["Auditor de Acessibilidade", "WCAG página por página"],
    712: ["Changelog Automático", "releases a partir dos commits"],
    720: ["Lighthouse CI", "performance a cada commit"],
    726: ["Feature Flags", "lançamentos graduais, botão de pânico"],
    730: ["Chaos Testing", "quebre de propósito"],
    731: ["Qualidade de Dados", "anomalias cedo"],
  };
  for (const [numero, [nome, funcao]] of Object.entries(esperado)) {
    const agente = agentePorNumero(Number(numero));
    assert.equal(agente?.nome, nome);
    assert.equal(agente?.funcao, funcao);
  }
});

test("porta de cada agente é NNN0 em 127.0.0.1, todas únicas", () => {
  const portas = new Set<number>();
  for (const agente of CATALOGO) {
    assert.equal(agente.porta, agente.numero * 10);
    assert.equal(agente.url, `http://127.0.0.1:${agente.porta}/`);
    portas.add(agente.porta);
  }
  assert.equal(portas.size, 32);
  assert.equal(Math.min(...portas), 7000);
  assert.equal(Math.max(...portas), 7310);
});

test("linguagens seguem o ciclo Go/TS/Python/Rust desde o 703 (700–702 extrapolado)", () => {
  assert.equal(agentePorNumero(700)?.linguagem, "TypeScript");
  assert.equal(agentePorNumero(701)?.linguagem, "Python");
  assert.equal(agentePorNumero(702)?.linguagem, "Rust");
  assert.equal(agentePorNumero(703)?.linguagem, "Go");
  assert.equal(agentePorNumero(704)?.linguagem, "TypeScript");
  assert.equal(agentePorNumero(731)?.linguagem, "Go");
  const s = estatisticas();
  assert.deepEqual(s.porLinguagem, { Go: 8, TypeScript: 8, Python: 8, Rust: 8 });
});

test("estatísticas: 9 categorias somando 32, maior é Testes & Qualidade (7)", () => {
  const s = estatisticas();
  assert.equal(s.total, 32);
  assert.equal(s.primeiro, 700);
  assert.equal(s.ultimo, 731);
  assert.equal(s.portaInicial, 7000);
  assert.equal(s.portaFinal, 7310);
  assert.equal(s.portaCentral, 7320);
  assert.equal(s.categorias, 9);
  assert.equal(Object.values(s.porCategoria).reduce((a, b) => a + b, 0), 32);
  assert.deepEqual(s.maiorCategoria, { nome: "Testes & Qualidade", agentes: 7 });
  assert.equal(s.porCategoria["Performance & Observabilidade"], 5);
  assert.equal(s.porCategoria["Produto & Experimentos"], 2);
});

test("busca ignora acento e acha por nome, função, número e linguagem", () => {
  assert.deepEqual(buscar("cobertura").map((a) => a.numero), [705]);
  assert.deepEqual(buscar("acessibilidade").map((a) => a.numero), [706]);
  assert.deepEqual(buscar("publicacao").map((a) => a.numero), [700, 712, 713]);
  assert.deepEqual(buscar("731").map((a) => a.numero), [731]);
  assert.equal(buscar("rust").length, 8);
  assert.equal(buscar("inexistente-xyz").length, 0);
  assert.equal(buscar("").length, 32);
});

test("filtrar por categoria e linguagem", () => {
  assert.equal(filtrar({ categoria: "Testes & Qualidade" }).length, 7);
  assert.equal(filtrar({ linguagem: "Go" }).length, 8);
  assert.deepEqual(
    filtrar({ categoria: "Testes & Qualidade", linguagem: "Go" }).map((a) => a.numero),
    [719, 731],
  );
  assert.equal(filtrar({}).length, 32);
});

test("demo é determinística, offline e traz os valores do catálogo", () => {
  const a = relatorioDemo(executarDemo());
  const b = relatorioDemo(executarDemo());
  assert.equal(a, b);
  assert.match(a, /32 agentes, do 700 ao 731/);
  assert.match(a, /127\.0\.0\.1:7000–7310 \(central em 7320\)/);
  assert.match(a, /Categorias: 9/);
  assert.match(a, /"Testes & Qualidade", com 7 agentes/);
  assert.match(a, /Go\s+8 agentes/);
  assert.match(a, /Sequência 700–731 sem buraco: sim/);
  const demo = executarDemo();
  assert.equal(demo.linguagensEquilibradas, true);
  assert.equal(demo.portasUnicas, true);
});

test("grafico.svg é determinístico e mostra categorias e linguagens", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.match(svg, /CENTRAL DE ENGENHARIA/);
  assert.match(svg, /32 agentes \(700–731\)/);
  assert.match(svg, /Testes &amp; Qualidade/);
  assert.match(svg, /TypeScript/);
  const versionado = readFileSync(new URL("../assets/grafico.svg", import.meta.url), "utf8");
  assert.equal(svg, versionado);
});

test("exemplo/catalogo-7xx.json confere com o catálogo do código", () => {
  const texto = readFileSync(new URL("../exemplo/catalogo-7xx.json", import.meta.url), "utf8");
  const dados = JSON.parse(texto) as { total: number; agentes: unknown[] };
  assert.equal(dados.total, 32);
  assert.deepEqual(dados.agentes, JSON.parse(JSON.stringify(CATALOGO)));
});
