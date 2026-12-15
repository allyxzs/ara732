// pagina.ts — a sala de controle da usina: um painel sinóptico de
// aço rebitado com 32 módulos-lâmpada (700–731), dois manômetros,
// um visor de LED e o botão de sondar o barramento local.
// HTML/CSS/JS inline, sem CDN, sem fonte externa. Só fala com a
// própria API em 127.0.0.1.

import { CATALOGO, CATEGORIAS, estatisticas } from "./catalogo.ts";
import type { Agente } from "./catalogo.ts";

const COR_LINGUAGEM: Record<string, string> = {
  Go: "#35c4e8",
  TypeScript: "#5b9bd5",
  Python: "#ffd343",
  Rust: "#e07b39",
};

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function modulo(agente: Agente): string {
  const cor = COR_LINGUAGEM[agente.linguagem];
  return `<button type="button" class="modulo" data-numero="${agente.numero}"
    data-nome="${escapar(agente.nome)}" data-funcao="${escapar(agente.funcao)}"
    data-categoria="${escapar(agente.categoria)}" data-linguagem="${agente.linguagem}"
    data-porta="${agente.porta}" data-url="${agente.url}"
    title="${agente.numero} ${escapar(agente.nome)} — ${escapar(agente.funcao)}">
    <span class="lampada" aria-hidden="true"></span>
    <span class="numero">${agente.numero}</span>
    <span class="nome">${escapar(agente.nome)}</span>
    <span class="rodape"><i style="background:${cor}"></i>${agente.linguagem} · :${agente.porta}</span>
  </button>`;
}

export function paginaHtml(): string {
  const s = estatisticas();
  const modulos = CATALOGO.map(modulo).join("\n");
  const chaves = CATEGORIAS.map(
    (c) => `<button type="button" class="chave" data-categoria="${escapar(c)}">${escapar(c)} <b>${s.porCategoria[c]}</b></button>`,
  ).join("\n");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 732 · Central de Engenharia — sala de controle 7xx</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; padding: 22px 14px 34px;
    background:
      radial-gradient(1100px 480px at 50% -120px, #3d4a42 0%, transparent 60%),
      repeating-linear-gradient(0deg, #1b201d 0 46px, #181d1a 46px 92px);
    color: #e8e4d8;
    font-family: "Courier New", ui-monospace, monospace;
  }
  .painel {
    max-width: 1180px; margin: 0 auto; position: relative;
    background: linear-gradient(165deg, #39423e, #2b332f 45%, #232a26);
    border: 3px solid #141816; border-radius: 14px;
    box-shadow: inset 0 2px 0 #5a675f, inset 0 -14px 28px rgba(0,0,0,.45),
      0 24px 50px rgba(0,0,0,.55);
    padding: 26px 28px 24px;
  }
  .painel::before, .painel::after {
    content: ""; position: absolute; width: 13px; height: 13px; border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #cfd6cf, #6b7670 55%, #2c332f);
    box-shadow: inset 0 -2px 3px rgba(0,0,0,.6);
  }
  .painel::before { top: 12px; left: 12px; }
  .painel::after { top: 12px; right: 12px; }
  header { display: flex; flex-wrap: wrap; gap: 18px; align-items: center; }
  .placa {
    flex: 1 1 340px; background: linear-gradient(180deg, #20261f, #171c18);
    border: 2px solid #0f130f; border-radius: 8px; padding: 14px 18px;
    box-shadow: inset 0 1px 0 #4c584e;
  }
  .placa small { letter-spacing: .34em; color: #e8b93c; font-size: 11px; }
  h1 {
    margin: 4px 0 2px; font-size: clamp(24px, 4vw, 38px); letter-spacing: .06em;
    text-transform: uppercase; color: #f2eedd;
    text-shadow: 0 2px 0 rgba(0,0,0,.7);
  }
  .placa p { margin: 0; color: #a9b8ab; font-size: 13px; line-height: 1.5; }
  .manometros { display: flex; gap: 16px; }
  .manometro { text-align: center; }
  .mostrador {
    width: 104px; height: 104px; border-radius: 50%; position: relative;
    background: radial-gradient(circle at 50% 42%, #f4efdc 0 58%, #ddd3b4 72%, #b7ab84);
    border: 7px solid #151a17;
    box-shadow: inset 0 0 0 2px #8d8262, 0 6px 14px rgba(0,0,0,.5);
  }
  .mostrador::before {
    content: ""; position: absolute; inset: 7px; border-radius: 50%;
    background: repeating-conic-gradient(from -120deg, #4a4433 0deg 1.6deg, transparent 1.6deg 24deg);
    -webkit-mask: radial-gradient(circle, transparent 62%, #000 63%);
            mask: radial-gradient(circle, transparent 62%, #000 63%);
  }
  .agulha {
    position: absolute; left: calc(50% - 2px); bottom: 50%; width: 4px; height: 38px;
    background: #b3231b; border-radius: 3px; transform-origin: 50% 100%;
    transform: rotate(-120deg); transition: transform .9s cubic-bezier(.3,1.4,.5,1);
  }
  .eixo {
    position: absolute; left: calc(50% - 7px); top: calc(50% - 7px);
    width: 14px; height: 14px; border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #6b7670, #22282a);
  }
  .manometro figcaption { margin-top: 7px; font-size: 11px; letter-spacing: .18em; color: #c9d2c6; }
  .manometro b { color: #ffd343; font-size: 15px; }
  .visor {
    margin: 20px 0 14px; background: #0a0f0a; border: 2px solid #0f130f;
    border-radius: 6px; padding: 11px 16px; min-height: 46px;
    color: #7dff8a; font-size: 15px; letter-spacing: .05em;
    text-shadow: 0 0 7px rgba(80,255,110,.65);
    box-shadow: inset 0 0 22px rgba(40,200,80,.16);
    overflow-wrap: anywhere;
  }
  .visor a { color: #ffd343; }
  .controles { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-bottom: 16px; }
  #sondar {
    font: inherit; font-weight: bold; letter-spacing: .12em; cursor: pointer;
    color: #231a04; background: linear-gradient(180deg, #ffd968, #e8a91c);
    border: 2px solid #141816; border-radius: 999px; padding: 12px 22px;
    box-shadow: 0 5px 0 #7a5a08, 0 10px 18px rgba(0,0,0,.45);
  }
  #sondar:active { transform: translateY(4px); box-shadow: 0 1px 0 #7a5a08; }
  #sondar:disabled { opacity: .55; cursor: wait; }
  #busca {
    font: inherit; flex: 1 1 220px; padding: 11px 14px; border-radius: 4px;
    background: #e9e2c9; color: #23281f; border: 2px solid #141816;
    box-shadow: inset 0 2px 5px rgba(0,0,0,.28);
  }
  .chaves { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 18px; }
  .chave {
    font: inherit; font-size: 11.5px; cursor: pointer; color: #d7ded2;
    background: linear-gradient(180deg, #46524a, #333d36);
    border: 1px solid #141816; border-radius: 4px; padding: 6px 10px;
    box-shadow: 0 3px 0 #141816;
  }
  .chave b { color: #ffd343; }
  .chave.ativa { background: linear-gradient(180deg, #e8b93c, #c98f14); color: #231a04; }
  .chave.ativa b { color: #7a2d08; }
  .grade {
    display: grid; grid-template-columns: repeat(8, 1fr); gap: 10px;
    background:
      repeating-linear-gradient(90deg, rgba(232,185,60,.14) 0 2px, transparent 2px 12.5%),
      linear-gradient(180deg, #1e2420, #1a201c);
    border: 2px solid #12160f; border-radius: 8px; padding: 14px;
    box-shadow: inset 0 4px 18px rgba(0,0,0,.55);
  }
  .modulo {
    font: inherit; text-align: left; cursor: pointer; color: #e8e4d8;
    display: flex; flex-direction: column; gap: 3px; min-height: 108px;
    background: linear-gradient(180deg, #313a34, #262e29);
    border: 1px solid #10140f; border-radius: 6px; padding: 9px 10px;
    box-shadow: inset 0 1px 0 #55635a, 0 4px 8px rgba(0,0,0,.4);
  }
  .modulo:hover, .modulo:focus-visible { outline: 2px solid #e8b93c; outline-offset: 1px; }
  .modulo.selecionado { outline: 2px solid #7dff8a; }
  .lampada {
    width: 17px; height: 17px; border-radius: 50%; align-self: flex-end;
    background: radial-gradient(circle at 35% 30%, #8a938a, #454e47 60%, #242b26);
    border: 2px solid #10140f;
  }
  .modulo.online .lampada {
    background: radial-gradient(circle at 35% 30%, #eaffea, #51e36b 55%, #128a2e);
    box-shadow: 0 0 13px rgba(81,227,107,.9);
  }
  .modulo.offline .lampada {
    background: radial-gradient(circle at 35% 30%, #ffb3a3, #e04a33 55%, #8a1f10);
    box-shadow: 0 0 9px rgba(224,74,51,.55);
  }
  .numero { font-size: 21px; font-weight: bold; letter-spacing: .08em; color: #f2eedd; }
  .nome { font-size: 11.5px; line-height: 1.3; flex: 1; color: #c9d2c6; }
  .rodape { font-size: 10.5px; color: #93a294; display: flex; align-items: center; gap: 5px; }
  .rodape i { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
  .oculto { display: none !important; }
  footer { margin-top: 18px; color: #93a294; font-size: 12px; line-height: 1.6; }
  footer code { color: #ffd343; }
  @media (max-width: 980px) { .grade { grid-template-columns: repeat(4, 1fr); } }
  @media (max-width: 540px) { .grade { grid-template-columns: repeat(2, 1fr); } }
</style>
</head>
<body>
<main class="painel">
  <header>
    <div class="placa">
      <small>ARA 732 · FAMÍLIA 7XX · ENGENHARIA &amp; QUALIDADE</small>
      <h1>Central de Engenharia</h1>
      <p>Sala de controle da usina: painel sinóptico dos ${s.total} agentes
      ${s.primeiro}–${s.ultimo}. Cada lâmpada é um agente local; a sonda só
      bate nas portas 127.0.0.1:${s.portaInicial}–${s.portaFinal}.</p>
    </div>
    <div class="manometros">
      <figure class="manometro">
        <div class="mostrador"><span class="agulha" id="agulha-online"></span><span class="eixo"></span></div>
        <figcaption>ONLINE<br><b id="conta-online">—/${s.total}</b></figcaption>
      </figure>
      <figure class="manometro">
        <div class="mostrador"><span class="agulha" id="agulha-catalogo"></span><span class="eixo"></span></div>
        <figcaption>CATÁLOGO<br><b>${s.total} agentes</b></figcaption>
      </figure>
    </div>
  </header>

  <div class="visor" id="visor" role="status">PAINEL LIGADO · ${s.total} MÓDULOS NO BARRAMENTO · APERTE SONDAR OU CLIQUE NUM MÓDULO</div>

  <div class="controles">
    <button type="button" id="sondar">⚡ SONDAR BARRAMENTO</button>
    <input id="busca" type="search" placeholder="etiqueta de busca: número, nome, função, linguagem…"
      aria-label="Buscar agente no painel">
  </div>

  <nav class="chaves" aria-label="Filtrar por categoria">
    <button type="button" class="chave ativa" data-categoria="">Todas <b>${s.total}</b></button>
    ${chaves}
  </nav>

  <section class="grade" id="grade" aria-label="Painel sinóptico dos agentes 700 a 731">
${modulos}
  </section>

  <footer>
    Sonda: TCP connect curto só em <code>127.0.0.1:${s.portaInicial}–${s.portaFinal}</code> —
    nenhum byte sai desta máquina. API local: <code>GET /api/health</code> ·
    <code>GET /api/catalogo</code> · <code>GET /api/sondar</code>.
    Central em <code>127.0.0.1:${s.portaCentral}</code>.
  </footer>
</main>
<script>
  var visor = document.getElementById("visor");
  var modulos = Array.prototype.slice.call(document.querySelectorAll(".modulo"));
  var categoriaAtiva = "";
  function angulo(fracao) { return -120 + Math.max(0, Math.min(1, fracao)) * 240; }
  document.getElementById("agulha-catalogo").style.transform =
    "rotate(" + angulo(1) + "deg)";

  function aplicarFiltro() {
    var termo = document.getElementById("busca").value.toLowerCase()
      .normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
    var visiveis = 0;
    modulos.forEach(function (m) {
      var texto = (m.dataset.numero + " " + m.dataset.nome + " " + m.dataset.funcao +
        " " + m.dataset.categoria + " " + m.dataset.linguagem + " " + m.dataset.porta)
        .toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
      var mostra = (!categoriaAtiva || m.dataset.categoria === categoriaAtiva) &&
        (!termo || texto.indexOf(termo) >= 0);
      m.classList.toggle("oculto", !mostra);
      if (mostra) visiveis++;
    });
    return visiveis;
  }
  document.getElementById("busca").addEventListener("input", function () {
    visor.textContent = aplicarFiltro() + " MÓDULO(S) VISÍVEL(IS) NO PAINEL";
  });
  document.querySelectorAll(".chave").forEach(function (chave) {
    chave.addEventListener("click", function () {
      document.querySelectorAll(".chave").forEach(function (c) { c.classList.remove("ativa"); });
      chave.classList.add("ativa");
      categoriaAtiva = chave.dataset.categoria;
      visor.textContent = (categoriaAtiva || "TODAS AS CATEGORIAS").toUpperCase() +
        " · " + aplicarFiltro() + " MÓDULO(S)";
    });
  });
  modulos.forEach(function (m) {
    m.addEventListener("click", function () {
      modulos.forEach(function (o) { o.classList.remove("selecionado"); });
      m.classList.add("selecionado");
      var estado = m.classList.contains("online") ? "ONLINE" :
        m.classList.contains("offline") ? "OFFLINE" : "SEM SONDA AINDA";
      visor.innerHTML = "";
      var texto = document.createTextNode(
        m.dataset.numero + " " + m.dataset.nome.toUpperCase() + " · " +
        m.dataset.funcao + " · " + m.dataset.categoria + " · " +
        m.dataset.linguagem + " · " + estado + " · ");
      var link = document.createElement("a");
      link.href = m.dataset.url;
      link.textContent = m.dataset.url;
      visor.appendChild(texto);
      visor.appendChild(link);
    });
  });
  document.getElementById("sondar").addEventListener("click", function () {
    var botao = this;
    botao.disabled = true;
    visor.textContent = "SONDANDO 127.0.0.1:7000–7310…";
    fetch("/api/sondar").then(function (r) { return r.json(); }).then(function (dados) {
      var porNumero = {};
      dados.resultados.forEach(function (r) { porNumero[r.numero] = r; });
      modulos.forEach(function (m) {
        var r = porNumero[m.dataset.numero];
        m.classList.toggle("online", !!(r && r.online));
        m.classList.toggle("offline", !(r && r.online));
      });
      document.getElementById("conta-online").textContent =
        dados.online + "/" + dados.total;
      document.getElementById("agulha-online").style.transform =
        "rotate(" + angulo(dados.total ? dados.online / dados.total : 0) + "deg)";
      visor.textContent = "SONDA COMPLETA · " + dados.online + " ONLINE · " +
        dados.offline + " OFFLINE · SÓ LOCALHOST";
    }).catch(function () {
      visor.textContent = "FALHA NA SONDA LOCAL — A CENTRAL CONTINUA NO AR?";
    }).then(function () { botao.disabled = false; });
  });
</script>
</body>
</html>
`;
}
