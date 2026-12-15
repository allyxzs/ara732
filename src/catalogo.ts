// catalogo.ts — o painel sinóptico em dados: os 32 agentes da família
// 7xx (700–731) que a Central de Engenharia cataloga e sonda.
//
// Nome e função de 703–731 vêm da descrição dos repositórios; 700–702
// já existiam (Publicação Segura, Auto Tester, Web Performance).
// Linguagem pelo ciclo Go/TypeScript/Python/Rust a partir do 703,
// extrapolado para trás em 700–702 (700 TS, 701 Python, 702 Rust).
// Porta de cada agente: NNN0, sempre em 127.0.0.1 — nada externo.

export type Linguagem = "Go" | "TypeScript" | "Python" | "Rust";

export interface Agente {
  numero: number;
  nome: string;
  funcao: string;
  categoria: string;
  linguagem: Linguagem;
  porta: number;
  url: string;
}

export const HOST = "127.0.0.1";
export const PORTA_CENTRAL = 7320;
export const LINGUAGENS: Linguagem[] = ["Go", "TypeScript", "Python", "Rust"];

export const CATEGORIAS = [
  "Publicação & Release",
  "Testes & Qualidade",
  "Performance & Observabilidade",
  "Código & Revisão",
  "Web & Experiência",
  "Dependências & Migração",
  "Documentação & Conhecimento",
  "Dados & Infra",
  "Produto & Experimentos",
] as const;

// [numero, nome, função, categoria, linguagem]
type Linha = [number, string, string, string, Linguagem];

const LINHAS: Linha[] = [
  [700, "Publicação Segura", "publicação segura de releases, sem vazar segredo nem pular etapa", "Publicação & Release", "TypeScript"],
  [701, "Auto Tester", "testes automáticos rodando sozinhos a cada mudança", "Testes & Qualidade", "Python"],
  [702, "Web Performance", "velocidade de página medida e vigiada", "Performance & Observabilidade", "Rust"],
  [703, "Code Reviewer", "revisão de código com contexto e sugestões claras", "Código & Revisão", "Go"],
  [704, "Gerador de Testes", "testes a partir do comportamento real", "Testes & Qualidade", "TypeScript"],
  [705, "Cobertura Viva", "onde testes realmente chegam", "Testes & Qualidade", "Python"],
  [706, "Auditor de Acessibilidade", "WCAG página por página", "Web & Experiência", "Rust"],
  [707, "SEO Técnico", "saúde técnica para buscadores", "Web & Experiência", "Go"],
  [708, "Guardião de Dependências", "vulns/atualizações", "Dependências & Migração", "TypeScript"],
  [709, "Analista de Bundle", "o que pesa no JS", "Web & Experiência", "Python"],
  [710, "Migrador de Framework", "upgrades em passos seguros", "Dependências & Migração", "Rust"],
  [711, "Documentação Viva", "docs que nascem do código", "Documentação & Conhecimento", "Go"],
  [712, "Changelog Automático", "releases a partir dos commits", "Publicação & Release", "TypeScript"],
  [713, "Release Manager", "versionamento/tags/publicação", "Publicação & Release", "Python"],
  [714, "Monitor de Uptime", "disponibilidade/latência 24h", "Performance & Observabilidade", "Rust"],
  [715, "Logs Inteligentes", "erros agrupados, causas", "Performance & Observabilidade", "Go"],
  [716, "Profiler", "gargalos CPU/memória", "Performance & Observabilidade", "TypeScript"],
  [717, "Auditor de Banco", "consultas lentas/índices", "Dados & Infra", "Python"],
  [718, "Testador de Contratos", "APIs cumprem promessas", "Testes & Qualidade", "Rust"],
  [719, "Regressão Visual", "diferenças de tela", "Testes & Qualidade", "Go"],
  [720, "Lighthouse CI", "performance a cada commit", "Performance & Observabilidade", "TypeScript"],
  [721, "Lint Personalizado", "regras do time virando código", "Código & Revisão", "Python"],
  [722, "Refatoração Assistida", "código limpo em passos verificados", "Código & Revisão", "Rust"],
  [723, "Débito Técnico", "mapa do que pagar primeiro", "Código & Revisão", "Go"],
  [724, "Onboarding de Repo", "repo explicado em minutos", "Documentação & Conhecimento", "TypeScript"],
  [725, "Arquitetura Visual", "diagramas vivos do código", "Documentação & Conhecimento", "Python"],
  [726, "Feature Flags", "lançamentos graduais, botão de pânico", "Produto & Experimentos", "Rust"],
  [727, "Experimentos", "A/B com estatística honesta", "Produto & Experimentos", "Go"],
  [728, "Custos de Nuvem", "para onde vai o dinheiro da infra", "Dados & Infra", "TypeScript"],
  [729, "Auditor de Infra", "IaC revisada e segura", "Dados & Infra", "Python"],
  [730, "Chaos Testing", "quebre de propósito", "Testes & Qualidade", "Rust"],
  [731, "Qualidade de Dados", "anomalias cedo", "Testes & Qualidade", "Go"],
];

export const CATALOGO: Agente[] = LINHAS.map(([numero, nome, funcao, categoria, linguagem]) => {
  const porta = numero * 10;
  return { numero, nome, funcao, categoria, linguagem, porta, url: `http://${HOST}:${porta}/` };
});

export interface Estatisticas {
  total: number;
  primeiro: number;
  ultimo: number;
  portaInicial: number;
  portaFinal: number;
  portaCentral: number;
  categorias: number;
  porLinguagem: Record<string, number>;
  porCategoria: Record<string, number>;
  maiorCategoria: { nome: string; agentes: number };
}

export function estatisticas(agentes: Agente[] = CATALOGO): Estatisticas {
  const porLinguagem: Record<string, number> = {};
  for (const linguagem of LINGUAGENS) porLinguagem[linguagem] = 0;
  const porCategoria: Record<string, number> = {};
  for (const categoria of CATEGORIAS) porCategoria[categoria] = 0;
  for (const agente of agentes) {
    porLinguagem[agente.linguagem] = (porLinguagem[agente.linguagem] ?? 0) + 1;
    porCategoria[agente.categoria] = (porCategoria[agente.categoria] ?? 0) + 1;
  }
  let maiorCategoria = { nome: "", agentes: 0 };
  for (const [nome, total] of Object.entries(porCategoria)) {
    if (total > maiorCategoria.agentes) maiorCategoria = { nome, agentes: total };
  }
  const numeros = agentes.map((a) => a.numero);
  return {
    total: agentes.length,
    primeiro: Math.min(...numeros),
    ultimo: Math.max(...numeros),
    portaInicial: Math.min(...agentes.map((a) => a.porta)),
    portaFinal: Math.max(...agentes.map((a) => a.porta)),
    portaCentral: PORTA_CENTRAL,
    categorias: Object.keys(porCategoria).filter((c) => porCategoria[c] > 0).length,
    porLinguagem,
    porCategoria,
    maiorCategoria,
  };
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Busca por número, nome, função, categoria ou linguagem (sem acento). */
export function buscar(termo: string, agentes: Agente[] = CATALOGO): Agente[] {
  const alvo = normalizar(termo.trim());
  if (!alvo) return [...agentes];
  return agentes.filter((a) =>
    normalizar(`${a.numero} ${a.nome} ${a.funcao} ${a.categoria} ${a.linguagem} ${a.porta}`).includes(alvo),
  );
}

export function filtrar(
  opcoes: { categoria?: string; linguagem?: string },
  agentes: Agente[] = CATALOGO,
): Agente[] {
  return agentes.filter((a) => {
    if (opcoes.categoria && normalizar(a.categoria) !== normalizar(opcoes.categoria)) return false;
    if (opcoes.linguagem && normalizar(a.linguagem) !== normalizar(opcoes.linguagem)) return false;
    return true;
  });
}

export function agentePorNumero(numero: number): Agente | undefined {
  return CATALOGO.find((a) => a.numero === numero);
}
