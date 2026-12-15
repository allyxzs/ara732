// main.ts — CLI do ARA 732 Central de Engenharia.
//
//   bin/ara732 demo [--json]        estatísticas do catálogo (offline,
//                                   sem sondar rede nenhuma)
//   bin/ara732 catalogo [--json] [--categoria X] [--linguagem Y]
//   bin/ara732 buscar <termo>       procura no catálogo 700–731
//   bin/ara732 sondar [--json] [--timeout ms]
//                                   TCP curto só em 127.0.0.1:7000–7310
//   bin/ara732 grafico [arquivo]    SVG determinístico do catálogo
//   bin/ara732 serve [--porta 7320] sala de controle web local
//   bin/ara732 --version / --help

import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { buscar, CATALOGO, estatisticas, filtrar } from "./catalogo.ts";
import type { Agente } from "./catalogo.ts";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { relatorioSonda, sondarCatalogo, TIMEOUT_PADRAO_MS } from "./sonda.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 732 · Central de Engenharia ${VERSAO}
Um painel, 32 lâmpadas: a sala de controle da família 7xx.

Catálogo/hub local dos agentes 700–731 (Engenharia & Qualidade), em
TypeScript no Node 22+, zero dependências. A sonda bate só nas portas
127.0.0.1:7000–7310 — nenhum byte sai desta máquina.

Uso:
  ./bin/ara732 demo                 estatísticas do catálogo (offline)
  ./bin/ara732 demo --json          a mesma demo em JSON
  ./bin/ara732 catalogo             os 32 agentes, um por linha
  ./bin/ara732 catalogo --json      catálogo completo em JSON
  ./bin/ara732 catalogo --linguagem Go
  ./bin/ara732 catalogo --categoria "Testes & Qualidade"
  ./bin/ara732 buscar cobertura     procura por nome, função, número…
  ./bin/ara732 sondar               quem está online no barramento local
  ./bin/ara732 sondar --json --timeout 150
  ./bin/ara732 grafico              imprime assets/grafico.svg
  ./bin/ara732 grafico arq.svg      grava o gráfico em arq.svg
  ./bin/ara732 serve                sala de controle em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara732 serve --porta 7320
  ./bin/ara732 --version            versão
  ./bin/ara732 --help               esta ajuda
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

function linhaAgente(agente: Agente): string {
  return (
    `${agente.numero} · ${agente.nome} · ${agente.linguagem} · ` +
    `127.0.0.1:${agente.porta} · ${agente.categoria} — ${agente.funcao}`
  );
}

function imprimirAgentes(agentes: Agente[], json: boolean): void {
  if (json) {
    console.log(JSON.stringify({ total: agentes.length, agentes }, null, 2));
    return;
  }
  for (const agente of agentes) console.log(linhaAgente(agente));
  console.log(`— ${agentes.length} agente(s) no painel`);
}

export async function executar(argv: string[]): Promise<number> {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "versao":
        console.log(`ara732-central-de-engenharia ${VERSAO}`);
        return 0;
      case "demo": {
        const resultado = executarDemo();
        if (args.includes("--json")) {
          console.log(JSON.stringify(resultado, null, 2));
        } else {
          process.stdout.write(relatorioDemo(resultado));
        }
        return resultado.sequenciaCompleta && resultado.portasUnicas ? 0 : 1;
      }
      case "catalogo": {
        const agentes = filtrar({
          categoria: opcao(args, "--categoria"),
          linguagem: opcao(args, "--linguagem"),
        });
        imprimirAgentes(agentes, args.includes("--json"));
        return 0;
      }
      case "buscar": {
        const termo = args.filter((a) => !a.startsWith("--")).join(" ");
        if (!termo) throw new Error("uso: buscar <termo>  (ex.: buscar cobertura)");
        imprimirAgentes(buscar(termo), args.includes("--json"));
        return 0;
      }
      case "sondar": {
        const timeoutMs = Number(opcao(args, "--timeout") ?? TIMEOUT_PADRAO_MS);
        if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 10000) {
          throw new Error(`timeout inválido: ${opcao(args, "--timeout")} (use 1–10000 ms)`);
        }
        const resumo = await sondarCatalogo(CATALOGO, { timeoutMs });
        if (args.includes("--json")) {
          console.log(JSON.stringify(resumo, null, 2));
        } else {
          process.stdout.write(relatorioSonda(resumo));
        }
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) {
          writeFileSync(destino, svg);
          console.log(`Gráfico gravado em ${destino}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "estatisticas": {
        console.log(JSON.stringify(estatisticas(), null, 2));
        return 0;
      }
      case "serve": {
        const porta = Number(opcao(args, "--porta") ?? PORTA_PADRAO);
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new Error(`porta inválida: ${opcao(args, "--porta")}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`Comando desconhecido: ${comando}\n`);
        console.error(AJUDA);
        return 2;
    }
  } catch (erro) {
    console.error(`Erro: ${erro instanceof Error ? erro.message : String(erro)}`);
    return 1;
  }
}

const executadoDireto =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (executadoDireto) {
  process.exitCode = await executar(process.argv.slice(2));
}
