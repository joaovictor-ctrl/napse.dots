# NAPSE Dots

Animações interativas dos 4 mascotes esféricos da NAPSE — **Bia**, **Finn**, **Rafa** e **Otto** — no espírito do projeto [bloub](https://github.com/jeremy-prt/bloub) (MIT): um personagem que muda de estado, pisca, acompanha o mouse e pode ser exportado em vídeo.

O kit deste repositório já vem recortado. O arquivo [`index.html`](index.html) anima os 4 mascotes com as camadas de `assets/camadas/`. O componente [`napse-dots.js`](napse-dots.js) permite colar uma tag em outro site. O guia para IAs está em [`AI-USAGE.md`](AI-USAGE.md) e [`llms.txt`](llms.txt). Também dá para colar o prompt de [`PROMPT.md`](PROMPT.md) em uma IA gratuita e gerar outra versão em HTML, CSS e JavaScript puros.

## Como abrir

- **GitHub Pages:** Settings → Pages → Branch `main` / root → [https://joaovictor-ctrl.github.io/napse.dots/](https://joaovictor-ctrl.github.io/napse.dots/)
- **Servidor local:** na raiz do repositório, rode `python -m http.server` e abra `http://localhost:8000/`.

Abrir o `index.html` direto por `file://` pode bloquear a leitura de pixels (`getImageData`). Nesse caso a página estima os olhos e sugere GitHub Pages ou o servidor local.

## Como usar em outro site

Uma tag de script registra o Web Component e carrega as camadas pelo jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/napse-dots.js"></script>
<napse-dot mascote="bia" estado="happy" modo="acessorios" tamanho="160" seguir-mouse></napse-dot>
```

API: `document.querySelector("napse-dot").setEstado("talking")`.

Exemplo mínimo: [`demo/embed.html`](demo/embed.html).

No React do sistema:

```tsx
import { useRef } from "react";
import { NapseDot, type NapseDotHandle } from "./react/NapseDot";

export function Clinica() {
  const ref = useRef<NapseDotHandle>(null);
  return (
    <>
      <NapseDot ref={ref} mascote="otto" estado="thinking" modo="acessorios" tamanho={160} seguirMouse />
      <button type="button" onClick={() => ref.current?.setEstado("talking")}>Falar</button>
    </>
  );
}
```

Para IAs de site ou vídeo, cole [`AI-USAGE.md`](AI-USAGE.md).

## Mascotes

| Mascote | Cor | Função | Visual com acessórios |
| --- | --- | --- | --- |
| **Bia** (`@bia.napse`) | Amarela / âmbar | Recepção e agendamento 24h | Cabelo loiro + headset |
| **Finn** (`@finn.napse`) | Verde | Financeiro do consultório | Cabelo grisalho |
| **Rafa** (`@rafa.napse`) | Roxo | Marketing e presença digital | Cabelo roxo espetado + fones |
| **Otto** (`@otto.napse`) | Azul | Rotina clínica e prontuário SOAP (apoio clínico de IA; não é médico) | Touca cirúrgica azul-clara |

## Paleta oficial

Fundos da marca:

| Uso | Hex |
| --- | --- |
| Fundo claro | `#F7F8FD` |
| Fundo navy | `#040C30` |
| Chroma-key das pranchas Gemini | `#FF00FF` |

Cores de cada mascote:

| Mascote | Principal | Destaque | Profundidade | Pálpebra |
| --- | --- | --- | --- | --- |
| Bia | `#EAA51B` | `#F9CB61` | `#8A5208` | `#B76E06` |
| Finn | `#84AC3B` | `#A2C56F` | `#436216` | `#557E1F` |
| Rafa | `#7D3CB2` | `#A46ACF` | `#300E4E` | `#462259` |
| Otto | `#348BC4` | `#A9CADD` | `#063D6A` | `#1A629F` |

A cor de pálpebra é a média amostrada nas sobrancelhas/pálpebras dos recortes de estúdio. Use-a no piscar, por cima da esclera branca.

## Camadas prontas para animar

Cada mascote tem 4 PNGs `512×512` com fundo transparente e **o mesmo enquadramento**. Sobreponha na mesma caixa, sem deslocar:

1. `corpo-limpo.png` **ou** `corpo-acessorios.png`
2. `pupilas.png`
3. `acessorios.png` — só no modo limpo, se quiser cabelo/headset por cima do corpo sem acessórios

Caminhos:

```
assets/camadas/bia/corpo-limpo.png
assets/camadas/bia/corpo-acessorios.png
assets/camadas/bia/pupilas.png
assets/camadas/bia/acessorios.png

assets/camadas/finn/corpo-limpo.png
assets/camadas/finn/corpo-acessorios.png
assets/camadas/finn/pupilas.png
assets/camadas/finn/acessorios.png

assets/camadas/rafa/corpo-limpo.png
assets/camadas/rafa/corpo-acessorios.png
assets/camadas/rafa/pupilas.png
assets/camadas/rafa/acessorios.png

assets/camadas/otto/corpo-limpo.png
assets/camadas/otto/corpo-acessorios.png
assets/camadas/otto/pupilas.png
assets/camadas/otto/acessorios.png
```

Combinações:

- **Limpo:** `corpo-limpo.png` + `pupilas.png`
- **Limpo com acessórios por camada:** `corpo-limpo.png` + `pupilas.png` + `acessorios.png`
- **Com acessórios:** `corpo-acessorios.png` + `pupilas.png`

As pupilas já estão registradas no centro da esclera branca. Os acessórios já encaixam no topo da bolinha. Não recorte de novo.

## Estrutura de pastas

```
assets/
  refs/
    mascotes-bolinhas-limpo.jpg
    mascotes-bolinhas-acessorios.jpg
    camadas/
      prancha-corpo-limpo-magenta.jpg
      prancha-corpo-acessorios-magenta.jpg
      prancha-pupilas-magenta.jpg
      prancha-acessorios-magenta.jpg
  limpo/
    bia.png  finn.png  rafa.png  otto.png
  acessorios/
    bia.png  finn.png  rafa.png  otto.png
  camadas/
    bia/    corpo-limpo.png  corpo-acessorios.png  pupilas.png  acessorios.png
    finn/   corpo-limpo.png  corpo-acessorios.png  pupilas.png  acessorios.png
    rafa/   corpo-limpo.png  corpo-acessorios.png  pupilas.png  acessorios.png
    otto/   corpo-limpo.png  corpo-acessorios.png  pupilas.png  acessorios.png
PROMPT.md
README.md
AI-USAGE.md
llms.txt
index.html
napse-dots.js
react/NapseDot.tsx
demo/embed.html
exports/
```

- `assets/refs/` — pranchas originais de estúdio.
- `assets/refs/camadas/` — as 4 pranchas Gemini em fundo magenta `#FF00FF`.
- `assets/limpo/` e `assets/acessorios/` — recortes de estúdio `512×512`, fundo transparente, pelos e esclera branca preservados.
- `assets/camadas/<mascote>/` — camadas chroma-key prontas para animação.
- `napse-dots.js` — Web Component `<napse-dot>` reutilizável.
- `exports/` — PNGs parados e WebM transparentes de exemplo (idle e happy).

## Como gerar a animação

1. Abra uma IA gratuita que aceite link de repositório ou upload de arquivos (ChatGPT, Gemini, Claude, etc.).
2. Cole o repositório `https://github.com/joaovictor-ctrl/napse.dots` ou envie a pasta `assets/camadas/`.
3. Copie a **Seção 1** de [`PROMPT.md`](PROMPT.md) e cole na IA.
4. Peça um único `index.html`. Abra no navegador: seletor dos 4 mascotes, alternância limpo/acessórios, estados `idle`, `thinking`, `happy`, `wink` e `talking`, piscar, olhar seguindo o mouse e exportação WebM.

A Seção 2 de `PROMPT.md` guarda os prompts usados para gerar as pranchas de camadas no Gemini com fundo `#FF00FF`. As camadas finais já estão neste repositório; use a Seção 2 só se precisar regenerar uma prancha.

## Licença e referência

A ideia de mascote interativo com estados, olhar e exportação segue o projeto [jeremy-prt/bloub](https://github.com/jeremy-prt/bloub), publicado sob licença MIT. Os mascotes, a paleta e os arquivos deste repositório são da NAPSE.
