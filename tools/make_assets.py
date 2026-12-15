#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) do ARA 732.

A cena é a sala de controle: painel sinóptico de aço rebitado com os
32 módulos reais do catálogo 700–731 (número, nome, linguagem e
porta), manômetro e visor de LED com os números da demo (32 agentes,
9 categorias, 8 por linguagem). O GIF anima a varredura da sonda
pelos módulos. Só PIL, sem rede.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LARG, ALT = 820, 460

# (numero, nome, linguagem) — o catálogo real 700–731.
AGENTES = [
    (700, "Publicação Segura", "TS"), (701, "Auto Tester", "Py"),
    (702, "Web Performance", "Rust"), (703, "Code Reviewer", "Go"),
    (704, "Gerador de Testes", "TS"), (705, "Cobertura Viva", "Py"),
    (706, "Auditor de Acessibilidade", "Rust"), (707, "SEO Técnico", "Go"),
    (708, "Guardião de Dependências", "TS"), (709, "Analista de Bundle", "Py"),
    (710, "Migrador de Framework", "Rust"), (711, "Documentação Viva", "Go"),
    (712, "Changelog Automático", "TS"), (713, "Release Manager", "Py"),
    (714, "Monitor de Uptime", "Rust"), (715, "Logs Inteligentes", "Go"),
    (716, "Profiler", "TS"), (717, "Auditor de Banco", "Py"),
    (718, "Testador de Contratos", "Rust"), (719, "Regressão Visual", "Go"),
    (720, "Lighthouse CI", "TS"), (721, "Lint Personalizado", "Py"),
    (722, "Refatoração Assistida", "Rust"), (723, "Débito Técnico", "Go"),
    (724, "Onboarding de Repo", "TS"), (725, "Arquitetura Visual", "Py"),
    (726, "Feature Flags", "Rust"), (727, "Experimentos", "Go"),
    (728, "Custos de Nuvem", "TS"), (729, "Auditor de Infra", "Py"),
    (730, "Chaos Testing", "Rust"), (731, "Qualidade de Dados", "Go"),
]
COR_LING = {"Go": (53, 196, 232), "TS": (91, 155, 213),
            "Py": (255, 211, 67), "Rust": (224, 123, 57)}

def fonte(nome, tamanho):
    caminhos = [
        f"/usr/share/fonts/truetype/dejavu/{nome}.ttf",
        f"/usr/share/fonts/truetype/liberation/{nome}.ttf",
    ]
    for caminho in caminhos:
        if os.path.exists(caminho):
            return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()

F_TITULO = fonte("DejaVuSansMono-Bold", 25)
F_SUB = fonte("DejaVuSansMono", 12)
F_VISOR = fonte("DejaVuSansMono-Bold", 14)
F_NUM = fonte("DejaVuSansMono-Bold", 16)
F_NOME = fonte("DejaVuSans", 9)
F_MINI = fonte("DejaVuSansMono", 9)
F_ROTULO = fonte("DejaVuSansMono-Bold", 10)

def quebrar(d, texto, fnt, largura):
    linhas, atual = [], ""
    for palavra in texto.split():
        tentativa = f"{atual} {palavra}".strip()
        if d.textlength(tentativa, font=fnt) <= largura:
            atual = tentativa
        else:
            if atual:
                linhas.append(atual)
            atual = palavra
    if atual:
        linhas.append(atual)
    return linhas[:2]

def manometro(d, cx, cy, raio, fracao, rotulo, valor):
    d.ellipse([cx - raio, cy - raio, cx + raio, cy + raio],
              fill=(244, 239, 220), outline=(21, 26, 23), width=6)
    for i in range(11):
        ang = math.radians(150 - i * 24)
        x1, y1 = cx + (raio - 13) * math.cos(ang), cy - (raio - 13) * math.sin(ang)
        x2, y2 = cx + (raio - 7) * math.cos(ang), cy - (raio - 7) * math.sin(ang)
        d.line([x1, y1, x2, y2], fill=(74, 68, 51), width=2)
    ang = math.radians(150 - max(0.0, min(1.0, fracao)) * 240)
    d.line([cx, cy, cx + (raio - 16) * math.cos(ang),
            cy - (raio - 16) * math.sin(ang)], fill=(179, 35, 27), width=4)
    d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=(34, 40, 42))
    d.text((cx, cy + raio + 4), f"{rotulo} {valor}", font=F_ROTULO,
           fill=(255, 211, 67), anchor="ma")

def cena(acesos, destaque, visor, fracao_manometro):
    img = Image.new("RGB", (LARG, ALT), (24, 29, 26))
    d = ImageDraw.Draw(img)
    # Painel de aço rebitado.
    d.rounded_rectangle([14, 12, LARG - 14, ALT - 12], 14,
                        fill=(43, 51, 47), outline=(20, 24, 22), width=3)
    d.line([22, 18, LARG - 22, 18], fill=(90, 103, 95), width=2)
    for x, y in [(30, 28), (LARG - 30, 28), (30, ALT - 28), (LARG - 30, ALT - 28)]:
        d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(138, 147, 138),
                  outline=(20, 24, 22), width=2)
        d.ellipse([x - 3, y - 4, x + 1, y], fill=(207, 214, 207))
    # Placa de identificação.
    d.rounded_rectangle([34, 30, 520, 104], 8, fill=(27, 33, 29),
                        outline=(15, 19, 15), width=2)
    d.text((50, 40), "ARA 732 · FAMÍLIA 7XX · ENGENHARIA & QUALIDADE",
           font=F_ROTULO, fill=(232, 185, 60))
    d.text((50, 56), "CENTRAL DE ENGENHARIA", font=F_TITULO, fill=(242, 238, 221))
    d.text((50, 86), "painel sinóptico 700–731 · sonda só 127.0.0.1:7000–7310",
           font=F_SUB, fill=(169, 184, 171))
    manometro(d, 596, 62, 36, fracao_manometro, "VARREDURA", f"{acesos}/32")
    manometro(d, 712, 62, 36, 1.0, "CATÁLOGO", "32 agentes")
    # Visor de LED.
    d.rounded_rectangle([34, 116, LARG - 34, 148], 6, fill=(10, 15, 10),
                        outline=(15, 19, 15), width=2)
    d.text((48, 125), visor, font=F_VISOR, fill=(125, 255, 138))
    # Grade sinóptica 8x4.
    gx, gy, gw, gh, gap = 34, 160, LARG - 68, ALT - 160 - 26, 7
    mw = (gw - gap * 7) / 8
    mh = (gh - gap * 3) / 4
    for i, (numero, nome, ling) in enumerate(AGENTES):
        col, lin = i % 8, i // 8
        x = gx + col * (mw + gap)
        y = gy + lin * (mh + gap)
        borda = (125, 255, 138) if i == destaque else (16, 20, 15)
        d.rounded_rectangle([x, y, x + mw, y + mh], 6, fill=(42, 50, 45),
                            outline=borda, width=2 if i == destaque else 1)
        # Lâmpada de estado.
        lx, ly = x + mw - 14, y + 13
        if i < acesos:
            d.ellipse([lx - 11, ly - 11, lx + 11, ly + 11],
                      fill=(40, 120, 55))
            cor_lamp = (81, 227, 107)
        else:
            cor_lamp = (69, 78, 71)
        d.ellipse([lx - 7, ly - 7, lx + 7, ly + 7], fill=cor_lamp,
                  outline=(16, 20, 15), width=2)
        d.text((x + 8, y + 5), str(numero), font=F_NUM, fill=(242, 238, 221))
        for j, linha in enumerate(quebrar(d, nome, F_NOME, mw - 14)):
            d.text((x + 8, y + 26 + j * 10), linha, font=F_NOME, fill=(201, 210, 198))
        d.ellipse([x + 8, y + mh - 13, x + 15, y + mh - 6], fill=COR_LING[ling])
        d.text((x + 19, y + mh - 15), f"{ling} :{numero * 10}",
               font=F_MINI, fill=(147, 162, 148))
    return img

def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    print_img = cena(
        acesos=32, destaque=-1,
        visor="32 MÓDULOS · 9 CATEGORIAS · 8 POR LINGUAGEM · CENTRAL :7320",
        fracao_manometro=1.0,
    )
    print_img.save(os.path.join(assets, "print.png"))

    quadros = []
    passos = [0, 3, 6, 9, 12, 16, 20, 24, 27, 30, 32, 32]
    for k, acesos in enumerate(passos):
        if k == len(passos) - 1:
            visor = "CENTRAL EM 127.0.0.1:7320 · APERTE SONDAR BARRAMENTO"
            destaque = 31
        elif acesos >= 32:
            visor = "VARREDURA COMPLETA · 32 MÓDULOS · SÓ LOCALHOST"
            destaque = -1
        else:
            numero = AGENTES[acesos][0]
            visor = f"SONDANDO 127.0.0.1:{numero * 10} · MÓDULO {numero}…"
            destaque = acesos
        quadros.append(cena(acesos, destaque, visor, acesos / 32))
    quadros[0].save(
        os.path.join(assets, "demo.gif"), save_all=True,
        append_images=quadros[1:], duration=[420] * 10 + [900, 1400], loop=0,
    )
    print(f"print.png e demo.gif ({len(quadros)} quadros) em {assets}")

if __name__ == "__main__":
    main()
