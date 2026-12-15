<p align="center">
  <img src="assets/demo.gif" alt="ARA 732 Central de Engenharia — varredura do painel sinóptico 700–731" width="820">
</p>

<p align="center">
  <img src="assets/logo.svg" alt="Logo do ARA 732: manômetro e lâmpadas do painel sinóptico" width="96">
</p>

<h1 align="center">ARA 732 · Central de Engenharia</h1>

<p align="center"><strong>Um painel, 32 lâmpadas: a sala de controle da família 7xx.</strong></p>

Catálogo/hub local dos agentes **700–731** (Engenharia & Qualidade): quem é
quem, em que linguagem cada um foi escrito, em que porta local ele mora — e,
com um botão, **quem está no ar agora**. A interface é a sala de controle de
uma usina: painel sinóptico de aço rebitado com 32 módulos-lâmpada,
manômetros analógicos, visor de LED e chaves de categoria. Roda só na sua
máquina, em TypeScript no Node 22+, **zero dependências** e sem build (type
stripping nativo). A sonda bate apenas nas portas `127.0.0.1:7000–7310` —
nenhum byte sai do computador.

## O que a central faz

- **Catálogo completo 700–731** — nome, função, categoria, linguagem (ciclo
  Go/TypeScript/Python/Rust) e porta `NNN0` de cada agente, com busca sem
  acento e filtros por categoria/linguagem.
- **Sonda do barramento local** — TCP connect curto (250 ms por padrão) só em
  `127.0.0.1`, em paralelo nas 32 portas: lâmpada verde para quem responde,
  vermelha para quem está desligado, com latência de quem está online.
- **Estatísticas do painel** — 32 agentes, 9 categorias, 8 agentes por
  linguagem; a maior categoria é *Testes & Qualidade*, com 7 agentes.
- **Gráfico determinístico** — `assets/grafico.svg` desenhado pelo próprio
  código, byte a byte igual a cada geração.
- **Sala de controle web** em `http://127.0.0.1:7320/` — clique num módulo
  para ver a ficha no visor de LED e abrir o agente; filtre pelas chaves de
  categoria ou pela etiqueta de busca; aperte **SONDAR BARRAMENTO** e veja
  as lâmpadas acenderem.

## Demonstração (offline, valores reais)

`./bin/ara732 demo` não sonda rede nenhuma — nem localhost. São só as
estatísticas do catálogo, idênticas em qualquer máquina:

```text
ARA 732 · Central de Engenharia — demonstração (offline, sem sondar rede)
Sala de controle da família 7xx: um painel, 32 lâmpadas.

Catálogo: 32 agentes, do 700 ao 731, portas 127.0.0.1:7000–7310 (central em 7320)
Categorias: 9 — a maior é "Testes & Qualidade", com 7 agentes

Por linguagem (ciclo Go/TypeScript/Python/Rust):
  Go          8 agentes
  TypeScript  8 agentes
  Python      8 agentes
  Rust        8 agentes

Por categoria:
  Publicação & Release               3
  Testes & Qualidade                 7
  Performance & Observabilidade      5
  Código & Revisão                   4
  Web & Experiência                  3
  Dependências & Migração            2
  Documentação & Conhecimento        3
  Dados & Infra                      3
  Produto & Experimentos             2

Sequência 700–731 sem buraco: sim
Portas únicas: sim · linguagens equilibradas: sim
```

## O painel: os 32 agentes

| Nº | Agente | Função | Categoria | Linguagem | Porta |
|---:|---|---|---|---|---:|
| 700 | Publicação Segura | publicação segura de releases, sem vazar segredo nem pular etapa | Publicação & Release | TypeScript | 7000 |
| 701 | Auto Tester | testes automáticos rodando sozinhos a cada mudança | Testes & Qualidade | Python | 7010 |
| 702 | Web Performance | velocidade de página medida e vigiada | Performance & Observabilidade | Rust | 7020 |
| 703 | Code Reviewer | revisão de código com contexto e sugestões claras | Código & Revisão | Go | 7030 |
| 704 | Gerador de Testes | testes a partir do comportamento real | Testes & Qualidade | TypeScript | 7040 |
| 705 | Cobertura Viva | onde testes realmente chegam | Testes & Qualidade | Python | 7050 |
| 706 | Auditor de Acessibilidade | WCAG página por página | Web & Experiência | Rust | 7060 |
| 707 | SEO Técnico | saúde técnica para buscadores | Web & Experiência | Go | 7070 |
| 708 | Guardião de Dependências | vulns/atualizações | Dependências & Migração | TypeScript | 7080 |
| 709 | Analista de Bundle | o que pesa no JS | Web & Experiência | Python | 7090 |
| 710 | Migrador de Framework | upgrades em passos seguros | Dependências & Migração | Rust | 7100 |
| 711 | Documentação Viva | docs que nascem do código | Documentação & Conhecimento | Go | 7110 |
| 712 | Changelog Automático | releases a partir dos commits | Publicação & Release | TypeScript | 7120 |
| 713 | Release Manager | versionamento/tags/publicação | Publicação & Release | Python | 7130 |
| 714 | Monitor de Uptime | disponibilidade/latência 24h | Performance & Observabilidade | Rust | 7140 |
| 715 | Logs Inteligentes | erros agrupados, causas | Performance & Observabilidade | Go | 7150 |
| 716 | Profiler | gargalos CPU/memória | Performance & Observabilidade | TypeScript | 7160 |
| 717 | Auditor de Banco | consultas lentas/índices | Dados & Infra | Python | 7170 |
| 718 | Testador de Contratos | APIs cumprem promessas | Testes & Qualidade | Rust | 7180 |
| 719 | Regressão Visual | diferenças de tela | Testes & Qualidade | Go | 7190 |
| 720 | Lighthouse CI | performance a cada commit | Performance & Observabilidade | TypeScript | 7200 |
| 721 | Lint Personalizado | regras do time virando código | Código & Revisão | Python | 7210 |
| 722 | Refatoração Assistida | código limpo em passos verificados | Código & Revisão | Rust | 7220 |
| 723 | Débito Técnico | mapa do que pagar primeiro | Código & Revisão | Go | 7230 |
| 724 | Onboarding de Repo | repo explicado em minutos | Documentação & Conhecimento | TypeScript | 7240 |
| 725 | Arquitetura Visual | diagramas vivos do código | Documentação & Conhecimento | Python | 7250 |
| 726 | Feature Flags | lançamentos graduais, botão de pânico | Produto & Experimentos | Rust | 7260 |
| 727 | Experimentos | A/B com estatística honesta | Produto & Experimentos | Go | 7270 |
| 728 | Custos de Nuvem | para onde vai o dinheiro da infra | Dados & Infra | TypeScript | 7280 |
| 729 | Auditor de Infra | IaC revisada e segura | Dados & Infra | Python | 7290 |
| 730 | Chaos Testing | quebre de propósito | Testes & Qualidade | Rust | 7300 |
| 731 | Qualidade de Dados | anomalias cedo | Testes & Qualidade | Go | 7310 |

Os três primeiros já existiam (700 Publicação Segura, 701 Auto Tester, 702
Web Performance); de 703 a 731, nome e função são os da descrição de cada
repositório. A linguagem segue o ciclo Go → TypeScript → Python → Rust a
partir do 703, extrapolado para trás em 700–702 — por isso são exatamente
**8 agentes por linguagem**.

<p align="center">
  <img src="assets/print.png" alt="Painel sinóptico da Central de Engenharia com os 32 módulos 700–731" width="820">
</p>

<p align="center">
  <img src="assets/grafico.svg" alt="Gráfico do catálogo 7xx por categoria e por linguagem, gerado pelo próprio código" width="820">
</p>

## Como rodar (CLI)

Requer Node 22.18+ (type stripping nativo de TypeScript). Sem `npm install`:
não há dependências.

```sh
./bin/ara732 demo                      # estatísticas do catálogo (offline)
./bin/ara732 demo --json               # a mesma demo em JSON
./bin/ara732 catalogo                  # os 32 agentes, um por linha
./bin/ara732 catalogo --json           # catálogo completo em JSON
./bin/ara732 catalogo --linguagem Go   # só os 8 em Go
./bin/ara732 catalogo --categoria "Testes & Qualidade"
./bin/ara732 buscar cobertura          # busca sem acento
./bin/ara732 sondar                    # quem está online (só 127.0.0.1)
./bin/ara732 sondar --json --timeout 150
./bin/ara732 grafico                   # imprime o SVG do catálogo
./bin/ara732 grafico meu-grafico.svg   # grava o SVG em arquivo
./bin/ara732 serve                     # sala de controle em 127.0.0.1:7320
./bin/ara732 --version
./bin/ara732 --help
```

Exemplos reais de saída:

```text
$ ./bin/ara732 buscar cobertura
705 · Cobertura Viva · Python · 127.0.0.1:7050 · Testes & Qualidade — onde testes realmente chegam
— 1 agente(s) no painel

$ ./bin/ara732 catalogo --linguagem Go
703 · Code Reviewer · Go · 127.0.0.1:7030 · Código & Revisão — revisão de código com contexto e sugestões claras
707 · SEO Técnico · Go · 127.0.0.1:7070 · Web & Experiência — saúde técnica para buscadores
711 · Documentação Viva · Go · 127.0.0.1:7110 · Documentação & Conhecimento — docs que nascem do código
… (8 agentes no total)
```

`sondar` imprime uma lâmpada por agente — `● online` com a latência em ms
para quem aceitou a conexão local, `○ offline` para o resto — e o placar
`online/32` no topo. Quantos estão online depende de quais agentes você
subiu na sua máquina; a central em si não sobe nem derruba ninguém, só
pergunta.

## Interface web

```sh
./bin/ara732 serve            # http://127.0.0.1:7320/
./bin/ara732 serve --porta 7320
```

A sala de controle mostra o painel sinóptico com os 32 módulos (número,
nome, linguagem e porta), dois manômetros (online e tamanho do catálogo),
visor de LED com a ficha do módulo clicado e o link para abrir o agente,
etiqueta de busca, chaves de filtro por categoria e o botão amarelo de
sondar. HTML/CSS/JS inline, sem CDN e sem fonte externa.

## API JSON (só localhost)

| Rota | O que devolve |
|---|---|
| `GET /` | a sala de controle (HTML) |
| `GET /api/health` | `{ ok, agente: "ara732-central-de-engenharia", porta: 7320, agentes: 32 }` |
| `GET /api/catalogo` | `{ ok, total, estatisticas, agentes: [...] }` — os 32 com nome, função, categoria, linguagem, porta e URL local |
| `GET /api/sondar` | `{ ok, total, online, offline, resultados: [...] }` — um resultado por agente, com `online` e `latenciaMs` |

Rota desconhecida responde `404`; método errado, `405`.

## Testes

```sh
node --test tests/*.test.ts    # ou: make test
make check                     # testes + gráfico byte a byte + demo
```

Os testes cobrem o catálogo (32 agentes, sequência 700–731, portas `NNN0`,
ciclo de linguagens com 8 de cada, 9 categorias somando 32, busca e
filtros, exemplo versionado conferindo com o código), a CLI/demo
(determinística byte a byte, gráfico igual ao `assets/grafico.svg`), a
sonda (servidor local efêmero detectado online, porta fechada offline, mock
do catálogo inteiro) e o servidor (`/api/health`, `/api/catalogo`,
`/api/sondar` com sonda mockada, painel com 32 módulos, 404/405). **Nenhum
teste depende de agentes 7xx no ar** nem toca a rede externa.

## Privacidade

Tudo local e privado, como o resto da família ARA:

- O servidor escuta **só em `127.0.0.1:7320`**; nada é exposto para a rede.
- A sonda faz TCP connect **só em `127.0.0.1:7000–7310`**, com timeout curto,
  e fecha em seguida — sem HTTP, sem DNS, sem rede externa. O host é fixo no
  código: não há como apontar a sonda para fora.
- A demo é 100% offline: estatísticas do catálogo embutido, sem sondar nem
  localhost.
- Zero dependências, sem CDN, sem telemetria, sem nuvem. O catálogo é dado
  público da família (número, nome, função, porta local) — nenhum dado seu
  é lido, gravado ou enviado.

## Estrutura

```text
bin/ara732            lançador executável (sh → node src/main.ts)
src/catalogo.ts       os 32 agentes 700–731, estatísticas, busca e filtros
src/sonda.ts          TCP curto só em 127.0.0.1 (conector injetável p/ testes)
src/demo.ts           demonstração determinística offline
src/grafico.ts        SVG do catálogo por categoria/linguagem
src/pagina.ts         sala de controle: painel sinóptico (HTML/CSS/JS inline)
src/servidor.ts       HTTP local 127.0.0.1:7320 + API JSON
src/main.ts           CLI (demo/catalogo/buscar/sondar/grafico/serve)
tests/                catálogo, CLI, sonda e servidor (node --test)
exemplo/              catalogo-7xx.json gerado por `catalogo --json`
assets/               logo.svg, print.png, demo.gif, grafico.svg
tools/make_assets.py  gera print.png e demo.gif com PIL (820×460)
```

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
