// grafico.ts — SVG determinístico do catálogo 7xx: barras por
// categoria e por linguagem, desenhadas pelo próprio código.
// Sem relógio, sem aleatório: byte a byte igual a cada geração.

import { estatisticas } from "./catalogo.ts";

const CORES_LINGUAGEM: Record<string, string> = {
  Go: "#00add8",
  TypeScript: "#3178c6",
  Python: "#e8b93c",
  Rust: "#d96c33",
};
const CORES_CATEGORIA = [
  "#7fb069", "#e8b93c", "#d96c33", "#4ea5d9", "#9b7ede",
  "#e05d7a", "#3bb4a6", "#c98a4b", "#8a9a5b",
];

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function gerarGrafico(): string {
  const s = estatisticas();
  const largura = 820;
  const altura = 460;
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}">`,
    `<rect width="${largura}" height="${altura}" fill="#23282c"/>`,
    `<rect x="10" y="10" width="${largura - 20}" height="${altura - 20}" fill="none" stroke="#4a5258" stroke-width="2"/>`,
    `<text x="36" y="48" font-family="monospace" font-size="21" font-weight="bold" fill="#e8e4d8">ARA 732 · CENTRAL DE ENGENHARIA</text>`,
    `<text x="36" y="72" font-family="monospace" font-size="13" fill="#9fb0a8">catálogo 7xx — ${s.total} agentes (${s.primeiro}–${s.ultimo}) · portas 127.0.0.1:${s.portaInicial}–${s.portaFinal}</text>`,
    `<text x="36" y="104" font-family="monospace" font-size="13" font-weight="bold" fill="#e8b93c">POR CATEGORIA</text>`,
  ];

  // Barras por categoria (esquerda).
  const categorias = Object.entries(s.porCategoria);
  const maxCategoria = Math.max(...categorias.map(([, n]) => n));
  categorias.forEach(([nome, total], i) => {
    const y = 120 + i * 34;
    const larguraBarra = Math.round((total / maxCategoria) * 190);
    partes.push(
      `<text x="36" y="${y + 13}" font-family="monospace" font-size="11.5" fill="#cfd6cf">${escapar(nome)}</text>`,
      `<rect x="272" y="${y}" width="${larguraBarra}" height="16" fill="${CORES_CATEGORIA[i % CORES_CATEGORIA.length]}"/>`,
      `<text x="${280 + larguraBarra}" y="${y + 13}" font-family="monospace" font-size="12" font-weight="bold" fill="#e8e4d8">${total}</text>`,
    );
  });

  // Barras por linguagem (direita, embaixo do título próprio).
  partes.push(
    `<text x="560" y="104" font-family="monospace" font-size="13" font-weight="bold" fill="#e8b93c">POR LINGUAGEM</text>`,
  );
  const linguagens = Object.entries(s.porLinguagem);
  const maxLinguagem = Math.max(...linguagens.map(([, n]) => n));
  linguagens.forEach(([nome, total], i) => {
    const y = 120 + i * 34;
    const larguraBarra = Math.round((total / maxLinguagem) * 110);
    partes.push(
      `<circle cx="570" cy="${y + 8}" r="6" fill="${CORES_LINGUAGEM[nome] ?? "#cccccc"}"/>`,
      `<text x="584" y="${y + 13}" font-family="monospace" font-size="11.5" fill="#cfd6cf">${escapar(nome)}</text>`,
      `<rect x="676" y="${y}" width="${larguraBarra}" height="16" fill="${CORES_LINGUAGEM[nome] ?? "#cccccc"}"/>`,
      `<text x="${684 + larguraBarra}" y="${y + 13}" font-family="monospace" font-size="12" font-weight="bold" fill="#e8e4d8">${total}</text>`,
    );
  });

  // Rodapé: a fileira de 32 lâmpadas do painel.
  partes.push(
    `<text x="560" y="292" font-family="monospace" font-size="11.5" fill="#9fb0a8">32 lâmpadas, uma por agente:</text>`,
  );
  for (let i = 0; i < s.total; i++) {
    const x = 566 + (i % 16) * 14;
    const y = 312 + Math.floor(i / 16) * 22;
    const linguagem = ["TypeScript", "Python", "Rust", "Go"][i % 4];
    partes.push(`<circle cx="${x}" cy="${y}" r="5" fill="${CORES_LINGUAGEM[linguagem]}"/>`);
  }
  partes.push(
    `<text x="36" y="436" font-family="monospace" font-size="11.5" fill="#9fb0a8">gerado por ./bin/ara732 grafico — determinístico, offline, só localhost</text>`,
    `</svg>`,
    ``,
  );
  return partes.join("\n");
}
