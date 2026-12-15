// demo.ts — demonstração determinística e offline da Central de
// Engenharia: só estatísticas do catálogo 700–731. A demo NÃO sonda
// rede nenhuma (nem localhost): mesmos bytes em qualquer máquina,
// em qualquer clone, a qualquer hora.

import { CATALOGO, estatisticas } from "./catalogo.ts";
import type { Estatisticas } from "./catalogo.ts";

export interface ResultadoDemo {
  estatisticas: Estatisticas;
  linguagensEquilibradas: boolean;
  portasUnicas: boolean;
  sequenciaCompleta: boolean;
}

export function executarDemo(): ResultadoDemo {
  const stats = estatisticas();
  const contagens = Object.values(stats.porLinguagem);
  const portas = CATALOGO.map((a) => a.porta);
  return {
    estatisticas: stats,
    linguagensEquilibradas: contagens.every((c) => c === contagens[0]),
    portasUnicas: new Set(portas).size === portas.length,
    sequenciaCompleta: CATALOGO.every((a, i) => a.numero === 700 + i),
  };
}

export function relatorioDemo(resultado: ResultadoDemo = executarDemo()): string {
  const s = resultado.estatisticas;
  const linhas: string[] = [
    "ARA 732 · Central de Engenharia — demonstração (offline, sem sondar rede)",
    "Sala de controle da família 7xx: um painel, 32 lâmpadas.",
    "",
    `Catálogo: ${s.total} agentes, do ${s.primeiro} ao ${s.ultimo}, ` +
      `portas 127.0.0.1:${s.portaInicial}–${s.portaFinal} (central em ${s.portaCentral})`,
    `Categorias: ${s.categorias} — a maior é "${s.maiorCategoria.nome}", ` +
      `com ${s.maiorCategoria.agentes} agentes`,
    "",
    "Por linguagem (ciclo Go/TypeScript/Python/Rust):",
  ];
  for (const [linguagem, total] of Object.entries(s.porLinguagem)) {
    linhas.push(`  ${linguagem.padEnd(11)} ${total} agentes`);
  }
  linhas.push("", "Por categoria:");
  for (const [categoria, total] of Object.entries(s.porCategoria)) {
    linhas.push(`  ${categoria.padEnd(34)} ${total}`);
  }
  linhas.push(
    "",
    `Sequência 700–731 sem buraco: ${resultado.sequenciaCompleta ? "sim" : "não"}`,
    `Portas únicas: ${resultado.portasUnicas ? "sim" : "não"} · ` +
      `linguagens equilibradas: ${resultado.linguagensEquilibradas ? "sim" : "não"}`,
    "",
    "Para ver quem está no ar de verdade: ./bin/ara732 sondar " +
      "(TCP curto, só 127.0.0.1:7000–7310).",
  );
  return linhas.join("\n") + "\n";
}
