# Changelog

## 1.0.0 — 2026-12-15

- Lançamento do ARA 732 Central de Engenharia, catálogo/hub local da
  família 7xx (Engenharia & Qualidade).
- Catálogo completo dos 32 agentes 700–731: nome, função, categoria,
  linguagem (ciclo Go/TypeScript/Python/Rust) e porta `NNN0`.
- CLI: `demo` determinística offline (sem sondar rede), `catalogo`
  com filtros, `buscar`, `sondar` (TCP curto só em
  `127.0.0.1:7000–7310`), `grafico` SVG determinístico, `serve`,
  `--version`/`--help`.
- Sala de controle web em `127.0.0.1:7320`: painel sinóptico de usina
  com 32 módulos-lâmpada, manômetros, visor de LED, busca e filtro
  por categoria.
- API JSON local: `GET /api/health`, `GET /api/catalogo`,
  `GET /api/sondar`.
- Testes de catálogo, CLI/demo, sonda (mock + servidor efêmero) e
  servidor, sem depender de agentes no ar.
