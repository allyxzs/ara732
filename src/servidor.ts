// servidor.ts — HTTP local da Central de Engenharia, só em
// 127.0.0.1:7320. Rotas: GET / (painel sinóptico), GET /api/health,
// GET /api/catalogo, GET /api/sondar (sonda TCP só nas portas locais
// do catálogo). Nenhuma rota fala com a rede externa.

import { createServer } from "node:http";
import type { Server, ServerResponse } from "node:http";
import { CATALOGO, HOST, PORTA_CENTRAL, estatisticas } from "./catalogo.ts";
import { sondarCatalogo } from "./sonda.ts";
import type { ResumoSonda } from "./sonda.ts";
import { paginaHtml } from "./pagina.ts";

export const PORTA_PADRAO = PORTA_CENTRAL;
export const AGENTE = "ara732-central-de-engenharia";

export interface OpcoesServidor {
  /** Injetável para testes: sonda mock sem depender de agentes no ar. */
  sondar?: () => Promise<ResumoSonda>;
}

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

const ROTAS: Record<string, string[]> = {
  "/": ["GET"],
  "/api/health": ["GET"],
  "/api/catalogo": ["GET"],
  "/api/sondar": ["GET"],
};

export function criarServidor(opcoes: OpcoesServidor = {}): Server {
  const sondar = opcoes.sondar ?? (() => sondarCatalogo());
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", `http://${HOST}`);
      const caminho = url.pathname;
      const metodo = req.method ?? "GET";
      const metodos = ROTAS[caminho];
      if (!metodos) {
        return responderJson(res, 404, { ok: false, erro: `rota não encontrada: ${caminho}` });
      }
      if (!metodos.includes(metodo)) {
        res.setHeader("allow", metodos.join(", "));
        return responderJson(res, 405, {
          ok: false,
          erro: `método ${metodo} não permitido em ${caminho}`,
        });
      }
      if (caminho === "/") {
        const html = paginaHtml();
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        return responderJson(res, 200, {
          ok: true,
          agente: AGENTE,
          porta: PORTA_PADRAO,
          agentes: CATALOGO.length,
        });
      }
      if (caminho === "/api/catalogo") {
        return responderJson(res, 200, {
          ok: true,
          total: CATALOGO.length,
          estatisticas: estatisticas(),
          agentes: CATALOGO,
        });
      }
      // /api/sondar — TCP curto só em 127.0.0.1:7000–7310.
      const resumo = await sondar();
      return responderJson(res, 200, { ok: true, ...resumo });
    } catch (erro) {
      return responderJson(res, 500, {
        ok: false,
        erro: erro instanceof Error ? erro.message : "erro inesperado",
      });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, HOST, () => {
    console.log(`ARA 732 · Central de Engenharia — sala de controle em http://${HOST}:${porta}/`);
    console.log(`Painel sinóptico 700–731 · sonda só em ${HOST}:7000–7310. Ctrl+C encerra.`);
  });
  return servidor;
}
