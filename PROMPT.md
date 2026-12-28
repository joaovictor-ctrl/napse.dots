# Prompt NAPSE Dots

Use a **Seção 1** para gerar a animação. As camadas já estão recortadas em `512×512` e alinhadas. A **Seção 2** documenta os prompts Gemini que geraram as pranchas em fundo magenta `#FF00FF`.

Repositório: `https://github.com/joaovictor-ctrl/napse.dots`

---

## Seção 1 — Prompt para colar na IA gratuita

Copie o bloco abaixo inteiro.

```
Você vai gerar UM único arquivo index.html, com HTML, CSS e JavaScript puros, sem frameworks, sem build, sem marca d’água e sem serviços pagos.

Projeto: NAPSE Dots — animações interativas dos 4 mascotes esféricos da NAPSE, inspiradas no projeto bloub (https://github.com/jeremy-prt/bloub, MIT): o personagem muda de estado, pisca, o olhar segue o mouse e o resultado pode ser exportado em vídeo.

Repositório de assets: https://github.com/joaovictor-ctrl/napse.dots
Use SOMENTE estes PNGs 512×512 com fundo transparente. Eles já compartilham o mesmo enquadramento. Empilhe as camadas na mesma caixa 512×512, com position:absolute; inset:0; width:100%; height:100%; object-fit:contain. NÃO recorte, NÃO recentralize e NÃO redimensione cada camada de um jeito diferente.

Caminhos (troque <mascote> por bia, finn, rafa ou otto):
- assets/camadas/<mascote>/corpo-limpo.png
- assets/camadas/<mascote>/corpo-acessorios.png
- assets/camadas/<mascote>/pupilas.png
- assets/camadas/<mascote>/acessorios.png

Se o preview da IA não conseguir ler o GitHub, use estes mesmos caminhos relativos e avise para abrir o index.html a partir da raiz do repositório clonado.

Composição obrigatória:
- Modo limpo: corpo-limpo.png + pupilas.png
- Modo limpo com acessórios em camadas: corpo-limpo.png + pupilas.png + acessorios.png
- Modo com acessórios: corpo-acessorios.png + pupilas.png
As pupilas já caem no centro da esclera branca. Os acessórios já encaixam no topo da bolinha.

Mascotes, da esquerda para a direita nas pranchas:
- Bia (@bia.napse) — amarela/âmbar — recepção e agendamento 24h — cabelo loiro + headset
- Finn (@finn.napse) — verde — financeiro do consultório — cabelo grisalho
- Rafa (@rafa.napse) — roxo — marketing e presença digital — cabelo roxo espetado + fones
- Otto (@otto.napse) — azul — rotina clínica e prontuário SOAP (apoio clínico de IA; não é médico) — touca cirúrgica azul-clara

Paleta oficial:
- Fundo claro: #F7F8FD
- Fundo navy: #040C30
- Bia: principal #EAA51B, destaque #F9CB61, profundidade #8A5208, pálpebra #B76E06
- Finn: principal #84AC3B, destaque #A2C56F, profundidade #436216, pálpebra #557E1F
- Rafa: principal #7D3CB2, destaque #A46ACF, profundidade #300E4E, pálpebra #462259
- Otto: principal #348BC4, destaque #A9CADD, profundidade #063D6A, pálpebra #1A629F

Interface:
- Fundo padrão #F7F8FD, com botão para alternar para #040C30
- Seletor dos 4 mascotes
- Alternância limpo ↔ acessórios
- Botões de estado: idle, thinking, happy, wink, talking
- Botão para exportar WebM
- Layout simples, centralizado, responsivo

Animação:
- idle: respiração suave (scale ~1.00–1.03) e micro-oscilação
- thinking: olhar sobe um pouco, bolinha inclina de leve, pupilas fazem um vai-e-vem curto
- happy: squash-and-stretch alegre, pupilas um pouco maiores
- wink: um olho pisca; o outro permanece aberto
- talking: boca/corpo pulsa no ritmo da fala; no Rafa a boca aberta do corpo-limpo/corpo-acessorios já existe, então anime escala e pupilas sem redesenhar a boca
- piscar natural: a cada 2.5–5.5 s, feche as pálpebras por ~120–180 ms. Desenhe as pálpebras em canvas ou divs por cima da esclera, na cor de pálpebra do mascote ativo. No wink, pisque só um olho
- olhar: as pupilas seguem o mouse com lerp (fator ~0.12). Limite o deslocamento para a íris continuar dentro da esclera branca. Não mova o corpo junto com as pupilas, só um parallax bem leve
- preserve o branco da esclera; não pinte por cima dela, exceto a pálpebra no piscar

Exportação WebM:
- grave o canvas/composição com MediaRecorder e canvas.captureStream(60)
- baixe napse-dots-<mascote>-<estado>.webm
- duração padrão de 4 segundos, com o estado atual em loop

Entrega:
- um único index.html autocontido (CSS e JS inline)
- comentários curtos em português
- sem dependências externas
- funcione ao abrir o arquivo no Chrome/Edge/Firefox a partir da pasta do repositório
```

---

## Seção 2 — Prompts Gemini das pranchas de camadas

Estes prompts geraram as 4 pranchas em `assets/refs/camadas/`. O fundo pedido é chroma-key magenta puro `#FF00FF`. As camadas finais já estão em `assets/camadas/<mascote>/`.

### 2.1 Corpos limpos, sem pupilas

```
Gere uma prancha quadrada com os 4 mascotes esféricos peludos 3D da NAPSE, alinhados da esquerda para a direita: Bia (amarela/âmbar), Finn (verde), Rafa (roxo), Otto (azul).
Fundo sólido chroma-key magenta puro #FF00FF, sem sombra, sem chão, sem texto.
Cada mascote é só o corpo esférico limpo, sem cabelo e sem acessórios.
Remova as pupilas e a íris. Preserve a esclera branca inteira, lisa e opaca, no lugar dos olhos.
Mantenha sobrancelhas, boca e textura de pelo.
Os 4 personagens devem ter o mesmo tamanho, a mesma linha dos olhos e o mesmo espaçamento.
```

Arquivo: `assets/refs/camadas/prancha-corpo-limpo-magenta.jpg`

### 2.2 Corpos com acessórios, sem pupilas

```
Gere uma prancha quadrada com os 4 mascotes esféricos peludos 3D da NAPSE, alinhados da esquerda para a direita:
Bia com cabelo loiro e headset, Finn com cabelo grisalho, Rafa com cabelo roxo espetado e fones, Otto com touca cirúrgica azul-clara.
Fundo sólido chroma-key magenta puro #FF00FF, sem sombra, sem chão, sem texto.
Remova as pupilas e a íris. Preserve a esclera branca inteira, lisa e opaca, no lugar dos olhos.
Mantenha cabelo, acessórios, sobrancelhas, boca e textura de pelo.
Os 4 personagens devem ter o mesmo tamanho, a mesma linha dos olhos e o mesmo espaçamento da prancha de corpos limpos.
```

Arquivo: `assets/refs/camadas/prancha-corpo-acessorios-magenta.jpg`

### 2.3 Pupilas e íris isoladas

```
Gere uma prancha quadrada só com os 4 pares de pupilas/íris dos mascotes da NAPSE, no mesmo alinhamento e na mesma linha dos olhos das pranchas de corpo: Bia, Finn, Rafa, Otto.
Cada olho tem íris colorida, pupila escura e reflexo branco.
Fundo sólido chroma-key magenta puro #FF00FF, sem esclera, sem corpo, sem sombra, sem texto.
Não desenhe o branco do olho. Só o par de pupilas de cada mascote, isolado.
```

Arquivo: `assets/refs/camadas/prancha-pupilas-magenta.jpg`

### 2.4 Cabelos e acessórios isolados

```
Gere uma prancha quadrada só com os cabelos e acessórios dos 4 mascotes da NAPSE, no mesmo alinhamento e na mesma escala das pranchas de corpo:
Bia — cabelo loiro + headset; Finn — cabelo grisalho; Rafa — cabelo roxo espetado + fones; Otto — touca cirúrgica azul-clara.
Fundo sólido chroma-key magenta puro #FF00FF, sem corpo, sem olhos, sem sombra, sem texto.
Cada peça deve caber exatamente no topo da bolinha correspondente.
```

Arquivo: `assets/refs/camadas/prancha-acessorios-magenta.jpg`

O roxo do Rafa (`#7D3CB2`) é distinto do magenta de fundo (`#FF00FF`: R alto, G baixo, B alto). Na hora de recortar, o chroma-key remove o fundo e preserva o pelo roxo.
