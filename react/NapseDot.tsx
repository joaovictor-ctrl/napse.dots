import {
  createElement,
  forwardRef,
  useEffect,
  useRef,
  type CSSProperties,
  type Ref
} from "react";

/** URL padrão do script no jsDelivr. Troque se hospedar o arquivo em outro lugar. */
export const NAPSE_DOTS_SCRIPT =
  "https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/napse-dots.js";

export type NapseMascote = "bia" | "finn" | "rafa" | "otto";
export type NapseEstado = "idle" | "thinking" | "happy" | "wink" | "talking";
export type NapseModo = "limpo" | "acessorios" | "camadas";

export type NapseDotHandle = HTMLElement & {
  setEstado: (estado: NapseEstado | string) => void;
  setMascote: (mascote: NapseMascote | string) => void;
  setModo: (modo: NapseModo | string) => void;
  quandoPronto: () => Promise<unknown>;
};

export type NapseDotProps = {
  mascote?: NapseMascote;
  estado?: NapseEstado;
  modo?: NapseModo;
  tamanho?: number | string;
  seguirMouse?: boolean;
  assetsBase?: string;
  fundo?: string;
  scriptSrc?: string;
  className?: string;
  style?: CSSProperties;
};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "napse-dot": {
        ref?: unknown;
        mascote?: string;
        estado?: string;
        modo?: string;
        tamanho?: string;
        fundo?: string;
        className?: string;
        style?: CSSProperties;
        "seguir-mouse"?: string;
        "assets-base"?: string;
      };
    }
  }
}

let cargaScript: Promise<void> | null = null;

function carregarScript(src: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.customElements && window.customElements.get("napse-dot")) {
    return Promise.resolve();
  }
  if (cargaScript) return cargaScript;
  cargaScript = new Promise(function (resolve, reject) {
    var existente = document.querySelector('script[data-napse-dots="1"]') as HTMLScriptElement | null;
    if (existente) {
      existente.addEventListener("load", function () { resolve(); });
      existente.addEventListener("error", function () { reject(new Error("Falha ao carregar napse-dots.js")); });
      return;
    }
    var s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.dataset.napseDots = "1";
    s.onload = function () { resolve(); };
    s.onerror = function () { reject(new Error("Falha ao carregar " + src)); };
    document.head.appendChild(s);
  });
  return cargaScript;
}

function aplicarRef(ref: Ref<NapseDotHandle> | undefined, no: NapseDotHandle | null) {
  if (!ref) return;
  if (typeof ref === "function") ref(no);
  else (ref as { current: NapseDotHandle | null }).current = no;
}

/**
 * Wrapper fino em volta do Web Component <napse-dot>.
 * Exemplo: <NapseDot mascote="bia" estado="happy" modo="acessorios" tamanho={160} seguirMouse />
 * API: ref.current.setEstado("talking")
 */
export const NapseDot = forwardRef<NapseDotHandle, NapseDotProps>(function NapseDot(props, ref) {
  var mascote = props.mascote ?? "bia";
  var estado = props.estado ?? "idle";
  var modo = props.modo ?? "acessorios";
  var tamanho = props.tamanho ?? 160;
  var seguirMouse = props.seguirMouse ?? true;
  var scriptSrc = props.scriptSrc ?? NAPSE_DOTS_SCRIPT;
  var interno = useRef<NapseDotHandle | null>(null);

  useEffect(function () {
    carregarScript(scriptSrc).catch(function (err) {
      console.error(err);
    });
  }, [scriptSrc]);

  useEffect(function () {
    var no = interno.current;
    if (no && typeof no.setEstado === "function") no.setEstado(estado);
  }, [estado]);

  function guardarRef(no: NapseDotHandle | null) {
    interno.current = no;
    aplicarRef(ref, no);
  }

  return createElement("napse-dot", {
    ref: guardarRef,
    mascote: mascote,
    estado: estado,
    modo: modo,
    tamanho: String(tamanho),
    fundo: props.fundo,
    className: props.className,
    style: props.style,
    "seguir-mouse": seguirMouse ? "" : undefined,
    "assets-base": props.assetsBase
  });
});

export default NapseDot;
