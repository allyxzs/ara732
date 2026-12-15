// sonda.ts — o multímetro da central: TCP connect curto, só em
// 127.0.0.1, só nas portas do catálogo (7000–7310). Nenhum byte sai
// da máquina: a sonda pergunta "tem alguém ouvindo nesta porta local?"
// e fecha. Sem HTTP, sem DNS, sem rede externa.

import { connect } from "node:net";
import { CATALOGO, HOST } from "./catalogo.ts";
import type { Agente } from "./catalogo.ts";

export const TIMEOUT_PADRAO_MS = 250;

export interface ResultadoSonda {
  numero: number;
  nome: string;
  porta: number;
  online: boolean;
  latenciaMs: number | null;
}

export interface ResumoSonda {
  total: number;
  online: number;
  offline: number;
  resultados: ResultadoSonda[];
}

export type Conector = (porta: number, timeoutMs: number) => Promise<boolean>;

/**
 * Tenta um TCP connect em 127.0.0.1:porta com timeout curto.
 * Resolve true se alguém aceitou a conexão, false em qualquer recusa
 * ou estouro de tempo. O host é fixo: não há como apontar para fora.
 */
export function sondarPorta(porta: number, timeoutMs: number = TIMEOUT_PADRAO_MS): Promise<boolean> {
  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    return Promise.reject(new Error(`porta inválida: ${porta}`));
  }
  if (!Number.isFinite(timeoutMs) || timeoutMs < 1 || timeoutMs > 10000) {
    return Promise.reject(new Error(`timeout inválido: ${timeoutMs} ms (use 1–10000)`));
  }
  return new Promise((resolve) => {
    const socket = connect({ host: HOST, port: porta });
    let encerrado = false;
    const terminar = (online: boolean) => {
      if (encerrado) return;
      encerrado = true;
      socket.destroy();
      resolve(online);
    };
    socket.setTimeout(timeoutMs);
    socket.once("connect", () => terminar(true));
    socket.once("timeout", () => terminar(false));
    socket.once("error", () => terminar(false));
  });
}

/**
 * Sonda todos os agentes do catálogo em paralelo. O conector é
 * injetável para testes (mock determinístico, sem depender de
 * agentes no ar); em produção é sempre sondarPorta em 127.0.0.1.
 */
export async function sondarCatalogo(
  agentes: Agente[] = CATALOGO,
  opcoes: { timeoutMs?: number; conectar?: Conector } = {},
): Promise<ResumoSonda> {
  const timeoutMs = opcoes.timeoutMs ?? TIMEOUT_PADRAO_MS;
  const conectar = opcoes.conectar ?? sondarPorta;
  const resultados = await Promise.all(
    agentes.map(async (agente): Promise<ResultadoSonda> => {
      const inicio = Date.now();
      let online = false;
      try {
        online = await conectar(agente.porta, timeoutMs);
      } catch {
        online = false;
      }
      return {
        numero: agente.numero,
        nome: agente.nome,
        porta: agente.porta,
        online,
        latenciaMs: online ? Math.max(0, Date.now() - inicio) : null,
      };
    }),
  );
  const online = resultados.filter((r) => r.online).length;
  return { total: resultados.length, online, offline: resultados.length - online, resultados };
}

export function relatorioSonda(resumo: ResumoSonda): string {
  const linhas = [
    `Sonda do barramento local — ${resumo.online}/${resumo.total} agentes online ` +
      `(${resumo.offline} offline), só 127.0.0.1`,
    "",
  ];
  for (const r of resumo.resultados) {
    const lampada = r.online ? "● online " : "○ offline";
    const latencia = r.online ? `  ${r.latenciaMs} ms` : "";
    linhas.push(`  ${lampada}  ${r.numero} ${r.nome} — 127.0.0.1:${r.porta}${latencia}`);
  }
  return linhas.join("\n") + "\n";
}
