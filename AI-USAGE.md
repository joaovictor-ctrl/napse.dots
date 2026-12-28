# Como usar os NAPSE Dots em IAs, sites e vídeos

Cole este arquivo (ou o [`llms.txt`](llms.txt)) na ferramenta. Os mascotes são da NAPSE: **Bia**, **Finn**, **Rafa** e **Otto**.

Repositório: https://github.com/joaovictor-ctrl/napse.dots  
Página: https://joaovictor-ctrl.github.io/napse.dots/

## Regras obrigatórias

- Os mascotes **não são médicos**, **não dão orientação clínica** e **não falam como médicos**.
- Otto apoia rotina clínica e prontuário SOAP como IA; ele não diagnostica, não prescreve e não substitui profissional de saúde.
- **Sem promessa de resultado** (CFM 2.336/2023): não prometa cura, ganho garantido, prazo de resultado clínico nem superioridade terapêutica.
- **Não distorça as proporções** (a cabeça é uma esfera; não estique, não achate, não mude o enquadramento 1:1).
- **Não mude as cores** oficiais abaixo.
- Não redesenhe pupilas, esclera, cabelo ou acessórios. Prefira os PNGs deste repositório como referência visual.

## Cores e papéis

Fundos: claro `#F7F8FD`, navy `#040C30`.

| Mascote | Papel | Principal | Destaque | Profundidade | Pálpebra |
| --- | --- | --- | --- | --- | --- |
| Bia (`@bia.napse`) | Recepção e agendamento 24h | `#EAA51B` | `#F9CB61` | `#8A5208` | `#B76E06` |
| Finn (`@finn.napse`) | Financeiro do consultório | `#84AC3B` | `#A2C56F` | `#436216` | `#557E1F` |
| Rafa (`@rafa.napse`) | Marketing e presença digital | `#7D3CB2` | `#A46ACF` | `#300E4E` | `#462259` |
| Otto (`@otto.napse`) | Rotina clínica e prontuário SOAP (apoio de IA; não é médico) | `#348BC4` | `#A9CADD` | `#063D6A` | `#1A629F` |

Visual com acessórios: Bia cabelo loiro + headset; Finn cabelo grisalho; Rafa cabelo roxo espetado + fones; Otto touca cirúrgica azul-clara.

## Site gerado por IA (uma tag)

Funciona em HTML colado no free.ai, Lovable, v0 e páginas estáticas:

```html
<script src="https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/napse-dots.js"></script>
<napse-dot mascote="bia" estado="idle" modo="acessorios" tamanho="160" seguir-mouse></napse-dot>
```

Espelho raw (mesmo arquivo):

```html
<script src="https://raw.githubusercontent.com/joaovictor-ctrl/napse.dots/main/napse-dots.js"></script>
```

Atributos:

- `mascote`: `bia` | `finn` | `rafa` | `otto`
- `estado`: `idle` | `thinking` | `happy` | `wink` | `talking`
- `modo`: `limpo` | `acessorios` | `camadas`
- `tamanho`: pixels ou CSS (`160`, `12rem`)
- `seguir-mouse`: pupilas acompanham o ponteiro
- `assets-base`: pasta das camadas, se não quiser o CDN
- `fundo`: cor CSS; omita para fundo transparente

Estados: `idle` respira; `thinking` inclina e olha para cima; `happy` pula; `wink` fecha um olho; `talking` pulsa no ritmo da fala. A piscada usa a cor de pálpebra do mascote.

API JavaScript:

```js
document.querySelector('napse-dot').setEstado('talking');
```

Exemplo mínimo: [`demo/embed.html`](demo/embed.html).

## React (sistema NAPSE)

```tsx
import { NapseDot } from "./react/NapseDot";

export function Recepcao() {
  return <NapseDot mascote="bia" estado="talking" modo="acessorios" tamanho={160} seguirMouse />;
}
```

O wrapper carrega o script do CDN e renderiza `<napse-dot>`. Para assets locais, passe `assetsBase="/assets/camadas"` e `scriptSrc="/napse-dots.js"`.

## URLs diretas dos PNGs

Base jsDelivr: `https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/`  
Base raw: `https://raw.githubusercontent.com/joaovictor-ctrl/napse.dots/main/`

Troque `<mascote>` por `bia`, `finn`, `rafa` ou `otto`.

- Recorte de estúdio limpo: `assets/limpo/<mascote>.png`
- Recorte com acessórios: `assets/acessorios/<mascote>.png`
- Camadas: `assets/camadas/<mascote>/corpo-limpo.png`, `corpo-acessorios.png`, `pupilas.png`, `acessorios.png`
- PNG parado de exemplo: `exports/<mascote>-idle.png`

Exemplos:

- https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/assets/acessorios/bia.png
- https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/assets/limpo/otto.png
- https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/exports/finn-idle.png

## WebM de exemplo

Fundo transparente (VP9), idle e happy:

- `exports/bia-idle.webm` · `exports/bia-happy.webm`
- `exports/finn-idle.webm` · `exports/finn-happy.webm`
- `exports/rafa-idle.webm` · `exports/rafa-happy.webm`
- `exports/otto-idle.webm` · `exports/otto-happy.webm`

CDN: `https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/exports/bia-idle.webm`

No [`index.html`](index.html) também dá para exportar WebM, WebM transparente e sequência de PNGs em `.zip`. Os arquivos em `exports/` já saem com fundo transparente. No navegador, o alpha do WebM depende do suporte a VP9 com alfa; se o navegador não gravar o canal alfa, use a sequência de PNGs.

## Prompts para vídeo IA (image-to-video)

Use o PNG como imagem de referência. Peça movimento curto, câmera parada, fundo liso.

**Bia — idle**

```
Use a imagem de referência da mascote Bia da NAPSE. Mantenha a esfera amarela #EAA51B, o mesmo enquadramento 1:1, cabelo loiro e headset. Animação suave de respiração, piscada natural, olhar amigável. Sem texto, sem fala médica, sem mudar cores nem proporções. Fundo #F7F8FD.
```

**Finn — happy**

```
Anime o mascote Finn da NAPSE a partir da imagem de referência. Esfera verde #84AC3B, cabelo grisalho, proporções idênticas. Pulinho alegre curto, squash-and-stretch leve, pupilas um pouco maiores. Sem texto, sem promessa financeira, sem distorcer a esfera. Fundo transparente ou #F7F8FD.
```

**Rafa — talking**

```
Anime o mascote Rafa da NAPSE a partir da imagem de referência. Esfera roxa #7D3CB2, cabelo roxo espetado e fones. Pulso rítmico de fala, piscadas, olhar para a câmera. Não mude a boca desenhada, as cores nem o formato esférico. Sem texto na tela.
```

**Otto — thinking**

```
Anime o mascote Otto da NAPSE a partir da imagem de referência. Esfera azul #348BC4 e touca cirúrgica azul-clara. Inclinação leve, olhar para cima, expressão pensativa. Otto é apoio de IA para rotina clínica; ele não é médico e não faz gesto de consulta. Sem jaleco extra, sem estetoscópio novo, sem mudar cores ou proporções.
```

Referências recomendadas: `assets/acessorios/<mascote>.png` ou `exports/<mascote>-idle.png`.
