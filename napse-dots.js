/**
 * NAPSE Dots — Web Component sem dependências.
 * Uso: <napse-dot mascote="bia" estado="idle" modo="acessorios" tamanho="160" seguir-mouse></napse-dot>
 * API: el.setEstado('talking'), el.setMascote('otto'), el.setModo('camadas')
 */
(function (global) {
  "use strict";

  var TAM = 512;
  var LERP_OLHAR = 0.12;
  var CDN_BASE = "https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/assets/camadas";
  var RAW_BASE = "https://raw.githubusercontent.com/joaovictor-ctrl/napse.dots/main/assets/camadas";
  var MASCOTES = {
    bia:  { nome: "Bia",  palpebra: "#B76E06", principal: "#EAA51B" },
    finn: { nome: "Finn", palpebra: "#557E1F", principal: "#84AC3B" },
    rafa: { nome: "Rafa", palpebra: "#462259", principal: "#7D3CB2" },
    otto: { nome: "Otto", palpebra: "#1A629F", principal: "#348BC4" }
  };
  var CAMADAS = ["corpo-limpo", "corpo-acessorios", "pupilas", "acessorios"];
  var ESTADOS = ["idle", "thinking", "happy", "wink", "talking"];
  var MODOS = ["limpo", "acessorios", "camadas"];

  var cacheImagens = {};
  var cacheOlhos = {};
  var scriptAtual = document.currentScript;

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function suave(t) { return t * t * (3 - 2 * t); }

  function criarPoseNeutra() {
    return {
      escalaX: 1, escalaY: 1, x: 0, y: 0, rot: 0,
      pupilaEscala: 1, olharExtraX: 0, olharExtraY: 0,
      palpebraEsq: 0, palpebraDir: 0
    };
  }

  /* Resolve a pasta das camadas: atributo, origem do script ou CDN público. */
  function basePadrao() {
    try {
      var src = scriptAtual && scriptAtual.src;
      if (src) {
        var u = new URL(src, global.location.href);
        if (u.protocol === "http:" || u.protocol === "https:" || u.protocol === "file:") {
          return u.href.replace(/\/[^\/]*$/, "/") + "assets/camadas";
        }
      }
    } catch (e) { /* segue para o CDN */ }
    return CDN_BASE;
  }

  function juntarUrl(base, id, camada) {
    return String(base).replace(/\/$/, "") + "/" + id + "/" + camada + ".png";
  }

  function carregarImagem(src) {
    var chave = src;
    if (cacheImagens[chave]) return cacheImagens[chave];
    cacheImagens[chave] = new Promise(function (resolve, reject) {
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () { resolve(img); };
      img.onerror = function () {
        delete cacheImagens[chave];
        reject(new Error("Falha ao carregar " + src));
      };
      img.src = src;
    });
    return cacheImagens[chave];
  }

  function precarregarBase(base) {
    var tarefas = [];
    var imagens = {};
    Object.keys(MASCOTES).forEach(function (id) {
      imagens[id] = {};
      CAMADAS.forEach(function (camada) {
        tarefas.push(
          carregarImagem(juntarUrl(base, id, camada)).then(function (img) {
            imagens[id][camada] = img;
          })
        );
      });
    });
    return Promise.all(tarefas).then(function () { return imagens; });
  }

  function lerPixels(img) {
    var off = document.createElement("canvas");
    off.width = TAM;
    off.height = TAM;
    var octx = off.getContext("2d", { willReadFrequently: true });
    octx.clearRect(0, 0, TAM, TAM);
    octx.drawImage(img, 0, 0, TAM, TAM);
    return octx.getImageData(0, 0, TAM, TAM);
  }

  function blobsConectados(mascara, minimo) {
    var visto = new Uint8Array(TAM * TAM);
    var lista = [];
    var pilhaX = new Int16Array(TAM * TAM);
    var pilhaY = new Int16Array(TAM * TAM);

    for (var y = 0; y < TAM; y++) {
      for (var x = 0; x < TAM; x++) {
        var idx0 = y * TAM + x;
        if (!mascara[idx0] || visto[idx0]) continue;
        var topo = 0;
        pilhaX[topo] = x;
        pilhaY[topo] = y;
        topo++;
        visto[idx0] = 1;
        var n = 0, sx = 0, sy = 0;
        var minx = x, maxx = x, miny = y, maxy = y;
        while (topo) {
          topo--;
          var cx = pilhaX[topo];
          var cy = pilhaY[topo];
          n++;
          sx += cx;
          sy += cy;
          if (cx < minx) minx = cx;
          if (cx > maxx) maxx = cx;
          if (cy < miny) miny = cy;
          if (cy > maxy) maxy = cy;
          for (var k = 0; k < 4; k++) {
            var nx = cx + (k === 0 ? 1 : k === 1 ? -1 : 0);
            var ny = cy + (k === 2 ? 1 : k === 3 ? -1 : 0);
            if (nx < 0 || ny < 0 || nx >= TAM || ny >= TAM) continue;
            var ni = ny * TAM + nx;
            if (!mascara[ni] || visto[ni]) continue;
            visto[ni] = 1;
            pilhaX[topo] = nx;
            pilhaY[topo] = ny;
            topo++;
          }
        }
        if (n >= minimo) {
          lista.push({
            n: n, cx: sx / n, cy: sy / n,
            minx: minx, miny: miny, maxx: maxx, maxy: maxy,
            rx: (maxx - minx + 1) / 2,
            ry: (maxy - miny + 1) / 2
          });
        }
      }
    }
    lista.sort(function (a, b) { return b.n - a.n; });
    return lista;
  }

  function caixaOpaca(data) {
    var minx = TAM, miny = TAM, maxx = 0, maxy = 0, n = 0;
    for (var y = 0; y < TAM; y++) {
      for (var x = 0; x < TAM; x++) {
        if (data[(y * TAM + x) * 4 + 3] > 24) {
          n++;
          if (x < minx) minx = x;
          if (y < miny) miny = y;
          if (x > maxx) maxx = x;
          if (y > maxy) maxy = y;
        }
      }
    }
    if (!n) return { minx: 80, miny: 90, maxx: 430, maxy: 470 };
    return { minx: minx, miny: miny, maxx: maxx, maxy: maxy };
  }

  function olhosPorBoundingBox(caixa) {
    var w = caixa.maxx - caixa.minx;
    var h = caixa.maxy - caixa.miny;
    var cy = caixa.miny + h * 0.40;
    var rx = w * 0.105;
    var ry = h * 0.078;
    var esq = { cx: caixa.minx + w * 0.34, cy: cy, rx: rx, ry: ry };
    var dir = { cx: caixa.minx + w * 0.66, cy: cy, rx: rx, ry: ry };
    return {
      olhos: [esq, dir],
      pupilas: [
        { cx: esq.cx, cy: esq.cy + 4, rx: rx * 0.72, ry: ry * 0.95, minx: esq.cx - rx, miny: esq.cy - ry, maxx: esq.cx + rx, maxy: esq.cy + ry },
        { cx: dir.cx, cy: dir.cy + 4, rx: rx * 0.72, ry: ry * 0.95, minx: dir.cx - rx, miny: dir.cy - ry, maxx: dir.cx + rx, maxy: dir.cy + ry }
      ],
      fallback: true
    };
  }

  /* Semente no branco da esclera e crescimento na sombra acinzentada da borda. */
  function mascaraEsclera(data) {
    var semente = new Uint8Array(TAM * TAM);
    var crescer = new Uint8Array(TAM * TAM);
    for (var i = 0, p = 0; i < data.length; i += 4, p++) {
      var r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a < 180) continue;
      var lum = (r + g + b) / 3;
      var sat = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum >= 205 && sat <= 38) semente[p] = 1;
      if (lum >= 168 && sat <= 48) crescer[p] = 1;
    }
    var saida = new Uint8Array(TAM * TAM);
    var pilha = new Int32Array(TAM * TAM);
    var topo = 0;
    for (var s = 0; s < semente.length; s++) {
      if (!semente[s] || saida[s]) continue;
      pilha[topo++] = s;
      saida[s] = 1;
      while (topo) {
        var idx = pilha[--topo];
        var x = idx % TAM;
        var y = (idx / TAM) | 0;
        for (var k = 0; k < 4; k++) {
          var nx = x + (k === 0 ? 1 : k === 1 ? -1 : 0);
          var ny = y + (k === 2 ? 1 : k === 3 ? -1 : 0);
          if (nx < 0 || ny < 0 || nx >= TAM || ny >= TAM) continue;
          var ni = ny * TAM + nx;
          if (saida[ni] || !crescer[ni]) continue;
          saida[ni] = 1;
          pilha[topo++] = ni;
        }
      }
    }
    return saida;
  }

  function detectarOlhosDe(imagens, id, aoFallback) {
    var chave = id + "|" + (imagens._base || "");
    if (cacheOlhos[chave]) return cacheOlhos[chave];
    var corpo = imagens[id]["corpo-limpo"];
    var pupilasImg = imagens[id].pupilas;
    try {
      var pixCorpo = lerPixels(corpo);
      var pixPup = lerPixels(pupilasImg);
      var mascaraOlho = mascaraEsclera(pixCorpo.data);
      var mascaraPup = new Uint8Array(TAM * TAM);
      for (var i = 0, p = 0; i < pixPup.data.length; i += 4, p++) {
        if (pixPup.data[i + 3] > 40) mascaraPup[p] = 1;
      }

      var blobsOlho = blobsConectados(mascaraOlho, 400).filter(function (bl) {
        var aspecto = bl.rx / Math.max(1, bl.ry);
        return aspecto > 0.65 && aspecto < 2.3 && bl.cy > 140 && bl.cy < 360 && bl.n < 12000;
      });
      var blobsPup = blobsConectados(mascaraPup, 200);

      if (blobsOlho.length < 2 || blobsPup.length < 2) {
        throw new Error("blobs insuficientes");
      }

      var olhos = blobsOlho.slice(0, 2).sort(function (a, b) { return a.cx - b.cx; });
      var pups = blobsPup.slice(0, 2).sort(function (a, b) { return a.cx - b.cx; });

      olhos.forEach(function (o) {
        o.cx = (o.minx + o.maxx) / 2;
        o.cy = (o.miny + o.maxy) / 2;
        o.rx += 2.4;
        o.ry += 2.8;
      });

      cacheOlhos[chave] = { olhos: olhos, pupilas: pups, fallback: false };
      return cacheOlhos[chave];
    } catch (err) {
      var caixa;
      try {
        caixa = caixaOpaca(lerPixels(corpo).data);
      } catch (e2) {
        caixa = { minx: 72, miny: 94, maxx: 444, maxy: 474 };
      }
      cacheOlhos[chave] = olhosPorBoundingBox(caixa);
      if (typeof aoFallback === "function") aoFallback(err);
      return cacheOlhos[chave];
    }
  }

  function mimeExportacao(preferirVp9) {
    if (typeof MediaRecorder === "undefined") return "";
    var tipos = preferirVp9
      ? ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
      : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
    for (var i = 0; i < tipos.length; i++) {
      if (MediaRecorder.isTypeSupported(tipos[i])) return tipos[i];
    }
    return "";
  }

  function vp9Disponivel() {
    return typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported("video/webm;codecs=vp9");
  }

  /* ZIP sem compressão (os PNG já vêm compactados). */
  function crc32(buf) {
    var tabela = crc32.tabela;
    if (!tabela) {
      tabela = crc32.tabela = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        tabela[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < buf.length; i++) crc = tabela[(crc ^ buf[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function u16(v) { return [v & 255, (v >>> 8) & 255]; }
  function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }

  function zipStore(arquivos) {
    var partes = [];
    var central = [];
    var offset = 0;
    arquivos.forEach(function (arq) {
      var nome = typeof TextEncoder !== "undefined" ? new TextEncoder().encode(arq.nome) : unescape(encodeURIComponent(arq.nome)).split("").map(function (c) { return c.charCodeAt(0); });
      var data = arq.dados;
      var crc = crc32(data);
      var local = [].concat(
        [0x50, 0x4b, 0x03, 0x04], u16(20), u16(0), u16(0), u16(0), u16(0),
        u32(crc), u32(data.length), u32(data.length), u16(nome.length), u16(0)
      );
      partes.push(new Uint8Array(local), nome, data);
      var centro = [].concat(
        [0x50, 0x4b, 0x01, 0x02], u16(20), u16(20), u16(0), u16(0), u16(0), u16(0),
        u32(crc), u32(data.length), u32(data.length), u16(nome.length), u16(0), u16(0),
        u16(0), u16(0), u32(0), u32(offset)
      );
      central.push(new Uint8Array(centro), nome);
      offset += local.length + nome.length + data.length;
    });
    var centralTam = 0;
    central.forEach(function (p) { centralTam += p.length; });
    var fim = new Uint8Array([].concat(
      [0x50, 0x4b, 0x05, 0x06], u16(0), u16(0), u16(arquivos.length), u16(arquivos.length),
      u32(centralTam), u32(offset), u16(0)
    ));
    return new Blob(partes.concat(central, [fim]), { type: "application/zip" });
  }

  function dataUrlParaBytes(dataUrl) {
    var bin = atob(dataUrl.split(",")[1]);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  var FOLHA = [
    ":host { display: inline-block; width: var(--napse-tamanho, 160px); height: var(--napse-tamanho, 160px); position: relative; }",
    "canvas { display: block; width: 100%; height: 100%; touch-action: none; }",
    ".msg { position: absolute; inset: 8px; display: flex; align-items: center; justify-content: center; text-align: center;",
    "  font: 13px/1.35 system-ui, sans-serif; color: #040C30; background: rgba(247,248,253,.92); border-radius: 12px; padding: 8px; }",
    ".msg.erro { color: #8a1f1f; background: #fff1f1; }",
    ".oculto { display: none !important; }"
  ].join("");

  class NapseDot extends HTMLElement {
    constructor() {
      super();
    }
    static get observedAttributes() {
      return ["mascote", "estado", "modo", "tamanho", "seguir-mouse", "assets-base", "fundo"];
    }
  }

  NapseDot.prototype.connectedCallback = function () {
    this._ligado = true;
    if (!this._canvas) this._iniciar();
    else {
      this._ligarPonteiro();
      if (!this._raf) {
        var self = this;
        this._raf = requestAnimationFrame(function (ts) { self._quadro(ts); });
      }
    }
  };

  NapseDot.prototype.disconnectedCallback = function () {
    this._ligado = false;
    this._parar();
  };

  NapseDot.prototype.attributeChangedCallback = function (nome, antigo, novo) {
    if (!this._ligado || antigo === novo) return;
    if (nome === "tamanho") this._aplicarTamanho();
    if (nome === "assets-base") this._recarregar();
    if (nome === "estado") this._tempoEstado = 0;
    if (nome === "mascote" && this._imagens) this._detectar();
  };

  NapseDot.prototype._iniciar = function () {
    var shadow = this.attachShadow({ mode: "open" });
    var style = document.createElement("style");
    style.textContent = FOLHA;
    this._canvas = document.createElement("canvas");
    this._canvas.width = TAM;
    this._canvas.height = TAM;
    this._canvas.setAttribute("role", "img");
    this._canvas.setAttribute("aria-label", "Mascote NAPSE animado");
    this._msg = document.createElement("div");
    this._msg.className = "msg";
    this._msg.textContent = "Carregando mascote…";
    shadow.appendChild(style);
    shadow.appendChild(this._canvas);
    shadow.appendChild(this._msg);
    this._ctx = this._canvas.getContext("2d", { alpha: true });

    this._pronto = false;
    this._falhou = false;
    this._usandoFallback = false;
    this._imagens = null;
    this._pose = criarPoseNeutra();
    this._poseAlvo = criarPoseNeutra();
    this._acessorioY = 0;
    this._acessorioRot = 0;
    this._acessorioVY = 0;
    this._acessorioVRot = 0;
    this._olharX = 0;
    this._olharY = 0;
    this._alvoOlharX = 0;
    this._alvoOlharY = 0;
    this._proximaPiscada = 0;
    this._piscadaInicio = -1;
    this._piscadaDuracao = 150;
    this._tempoEstado = 0;
    this._ultimoTs = 0;
    this._dpr = 1;
    this._raf = 0;
    this._gravando = false;
    this._fundoExport = null;
    this._infoOlhos = null;

    this._aplicarTamanho();
    this._ajustarCanvas();
    this._ligarPonteiro();
    this._recarregar();
  };

  NapseDot.prototype._parar = function () {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._desligarPonteiro();
  };

  NapseDot.prototype._aplicarTamanho = function () {
    var t = this.getAttribute("tamanho") || "160";
    if (/^\d+(\.\d+)?$/.test(t)) t = t + "px";
    this.style.setProperty("--napse-tamanho", t);
  };

  NapseDot.prototype._ajustarCanvas = function () {
    var dpr = Math.max(1, Math.min(2, global.devicePixelRatio || 1));
    this._dpr = dpr;
    this._canvas.width = Math.round(TAM * dpr);
    this._canvas.height = Math.round(TAM * dpr);
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  NapseDot.prototype._baseAssets = function () {
    return this.getAttribute("assets-base") || basePadrao();
  };

  NapseDot.prototype._mostrar = function (texto, erro) {
    this._msg.textContent = texto;
    this._msg.classList.toggle("erro", !!erro);
    this._msg.classList.remove("oculto");
  };

  NapseDot.prototype._esconderMsg = function () {
    this._msg.classList.add("oculto");
  };

  NapseDot.prototype._recarregar = function () {
    var self = this;
    var base = this._baseAssets();
    this._pronto = false;
    this._falhou = false;
    this._mostrar("Carregando mascote…", false);
    this._carga = precarregarBase(base).then(function (imagens) {
      imagens._base = base;
      self._imagens = imagens;
      Object.keys(MASCOTES).forEach(function (id) {
        detectarOlhosDe(imagens, id, function () {
          self._usandoFallback = true;
        });
      });
      self._detectar();
      self._pronto = true;
      self._esconderMsg();
      if (self._usandoFallback) {
        self._mostrar("Não foi possível ler os pixels (comum em file:// ou CORS). Olhos estimados. Prefira GitHub Pages ou python -m http.server.", false);
        setTimeout(function () { if (self._pronto) self._esconderMsg(); }, 6000);
      }
      self._proximaPiscada = performance.now() + 2500 + Math.random() * 3000;
      self._ultimoTs = 0;
      if (!self._raf) self._raf = requestAnimationFrame(function (ts) { self._quadro(ts); });
      self.dispatchEvent(new CustomEvent("napse-pronto", { bubbles: true }));
    }).catch(function (err) {
      self._falhou = true;
      self._mostrar("Não foi possível carregar as imagens dos mascotes. " + (err && err.message ? err.message : ""), true);
      self.dispatchEvent(new CustomEvent("napse-erro", { detail: err, bubbles: true }));
    });
    return this._carga;
  };

  NapseDot.prototype.quandoPronto = function () {
    var self = this;
    if (this._pronto) return Promise.resolve(this);
    return (this._carga || Promise.resolve()).then(function () {
      if (self._falhou) throw new Error("Mascote não carregou");
      return self;
    });
  };

  NapseDot.prototype._mascote = function () {
    var id = (this.getAttribute("mascote") || "bia").toLowerCase();
    return MASCOTES[id] ? id : "bia";
  };

  NapseDot.prototype._estado = function () {
    var e = (this.getAttribute("estado") || "idle").toLowerCase();
    return ESTADOS.indexOf(e) >= 0 ? e : "idle";
  };

  NapseDot.prototype._modo = function () {
    var m = (this.getAttribute("modo") || "limpo").toLowerCase();
    if (m === "acessórios") m = "acessorios";
    return MODOS.indexOf(m) >= 0 ? m : "limpo";
  };

  NapseDot.prototype._detectar = function () {
    if (!this._imagens) return null;
    var self = this;
    this._infoOlhos = detectarOlhosDe(this._imagens, this._mascote(), function () {
      self._usandoFallback = true;
    });
    return this._infoOlhos;
  };

  NapseDot.prototype.setEstado = function (estado) {
    this.setAttribute("estado", estado);
    return this;
  };
  NapseDot.prototype.setMascote = function (mascote) {
    this.setAttribute("mascote", mascote);
    return this;
  };
  NapseDot.prototype.setModo = function (modo) {
    this.setAttribute("modo", modo);
    return this;
  };

  Object.defineProperty(NapseDot.prototype, "canvas", {
    get: function () { return this._canvas; }
  });
  Object.defineProperty(NapseDot.prototype, "pronto", {
    get: function () { return !!this._pronto; }
  });
  Object.defineProperty(NapseDot.prototype, "fallback", {
    get: function () { return !!this._usandoFallback; }
  });

  NapseDot.prototype.detectarOlhos = function (id) {
    if (!this._imagens) return null;
    return detectarOlhosDe(this._imagens, id || this._mascote());
  };

  NapseDot.prototype._ligarPonteiro = function () {
    var self = this;
    this._onMove = function (ev) { self._atualizarAlvo(ev); };
    this._onLeave = function () { self._soltarOlhar(); };
    this._canvas.addEventListener("pointermove", this._onMove);
    this._canvas.addEventListener("pointerdown", this._onMove);
    this._canvas.addEventListener("pointerleave", this._onLeave);
    this._onWinMove = function (ev) {
      if (!self.hasAttribute("seguir-mouse")) return;
      self._atualizarAlvo(ev);
    };
    this._onWinLeave = function () {
      if (self.hasAttribute("seguir-mouse")) self._soltarOlhar();
    };
    global.addEventListener("pointermove", this._onWinMove);
    global.addEventListener("blur", this._onWinLeave);
    this._onResize = function () { self._ajustarCanvas(); };
    global.addEventListener("resize", this._onResize);
  };

  NapseDot.prototype._desligarPonteiro = function () {
    if (!this._canvas) return;
    this._canvas.removeEventListener("pointermove", this._onMove);
    this._canvas.removeEventListener("pointerdown", this._onMove);
    this._canvas.removeEventListener("pointerleave", this._onLeave);
    global.removeEventListener("pointermove", this._onWinMove);
    global.removeEventListener("blur", this._onWinLeave);
    global.removeEventListener("resize", this._onResize);
  };

  NapseDot.prototype._atualizarAlvo = function (ev) {
    var r = this._canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var cx = (ev.clientX - r.left) / r.width * TAM;
    var cy = (ev.clientY - r.top) / r.height * TAM;
    this._alvoOlharX = clamp((cx - TAM / 2) * 0.08, -18, 18);
    this._alvoOlharY = clamp((cy - TAM / 2) * 0.08, -14, 14);
  };

  NapseDot.prototype._soltarOlhar = function () {
    this._alvoOlharX = 0;
    this._alvoOlharY = 0;
  };

  NapseDot.prototype._poseDoEstado = function (t) {
    var p = criarPoseNeutra();
    var estado = this._estado();
    if (estado === "idle") {
      var resp = 0.5 + 0.5 * Math.sin(t * 2.15);
      var s = 1 + 0.03 * resp;
      p.escalaX = s;
      p.escalaY = s;
      p.x = Math.sin(t * 1.25) * 1.6;
      p.y = Math.sin(t * 1.7) * 1.2;
      p.rot = Math.sin(t * 0.9) * 0.012;
    } else if (estado === "thinking") {
      p.rot = -0.09;
      p.y = -2;
      p.olharExtraY = -11;
      p.olharExtraX = Math.sin(t * 2.4) * 7;
      p.escalaX = 1.01;
      p.escalaY = 1.01;
    } else if (estado === "happy") {
      var ciclo = (t % 0.72) / 0.72;
      var pulo = 0;
      var squash = 1;
      if (ciclo < 0.18) {
        squash = 1 - 0.12 * (ciclo / 0.18);
      } else if (ciclo < 0.55) {
        var u = (ciclo - 0.18) / 0.37;
        pulo = Math.sin(u * Math.PI) * 34;
        squash = 1.10 - 0.04 * Math.sin(u * Math.PI);
      } else {
        var v = (ciclo - 0.55) / 0.17;
        squash = 1 - 0.14 * Math.sin(Math.min(1, v) * Math.PI);
      }
      p.y = -pulo;
      p.escalaX = 2 - squash;
      p.escalaY = squash;
      p.pupilaEscala = 1.16;
    } else if (estado === "wink") {
      p.palpebraDir = 1;
      p.escalaX = 1.01;
      p.escalaY = 1.01;
      p.rot = 0.03;
    } else if (estado === "talking") {
      var fala = 0.5 + 0.5 * Math.sin(t * 14);
      p.escalaX = 1 + 0.018 * fala;
      p.escalaY = 1 + 0.03 * fala;
      p.y = Math.sin(t * 14) * 1.4;
      p.olharExtraY = Math.sin(t * 7) * 1.5;
    }
    return p;
  };

  NapseDot.prototype._atualizarPose = function (dt, t) {
    this._poseAlvo = this._poseDoEstado(t);
    var k = 1 - Math.pow(0.0008, dt);
    k = clamp(k, 0.16, 0.42);
    var pose = this._pose;
    var alvo = this._poseAlvo;
    pose.escalaX = lerp(pose.escalaX, alvo.escalaX, k);
    pose.escalaY = lerp(pose.escalaY, alvo.escalaY, k);
    pose.x = lerp(pose.x, alvo.x, k);
    pose.y = lerp(pose.y, alvo.y, k);
    pose.rot = lerp(pose.rot, alvo.rot, k);
    pose.pupilaEscala = lerp(pose.pupilaEscala, alvo.pupilaEscala, k);
    pose.olharExtraX = lerp(pose.olharExtraX, alvo.olharExtraX, k);
    pose.olharExtraY = lerp(pose.olharExtraY, alvo.olharExtraY, k);
    var kPalpebra = this._estado() === "wink" ? Math.max(k, 0.35) : k;
    pose.palpebraEsq = lerp(pose.palpebraEsq, alvo.palpebraEsq, kPalpebra);
    pose.palpebraDir = lerp(pose.palpebraDir, alvo.palpebraDir, kPalpebra);

    this._acessorioVY += (pose.y - this._acessorioY) * 0.18;
    this._acessorioVY *= 0.78;
    this._acessorioY += this._acessorioVY;
    this._acessorioVRot += (pose.rot - this._acessorioRot) * 0.16;
    this._acessorioVRot *= 0.80;
    this._acessorioRot += this._acessorioVRot;
  };

  NapseDot.prototype._valorPiscada = function (agora) {
    if (this._piscadaInicio < 0) return 0;
    var u = (agora - this._piscadaInicio) / this._piscadaDuracao;
    if (u >= 1) {
      this._piscadaInicio = -1;
      this._proximaPiscada = agora + 2500 + Math.random() * 3000;
      return 0;
    }
    if (u < 0.4) return suave(u / 0.4);
    if (u < 0.55) return 1;
    return 1 - suave((u - 0.55) / 0.45);
  };

  NapseDot.prototype._limitarOlhar = function (info, dx, dy) {
    var maxAbsX = 99, maxAbsY = 99;
    var escala = this._pose.pupilaEscala;
    for (var i = 0; i < 2; i++) {
      var olho = info.olhos[i];
      var pup = info.pupilas[i];
      var margemX = Math.max(2, olho.rx - pup.rx * escala - 1.5);
      var margemY = Math.max(2, olho.ry - pup.ry * escala - 1.5);
      var baseX = pup.cx - olho.cx;
      var baseY = pup.cy - olho.cy;
      maxAbsX = Math.min(maxAbsX, margemX - Math.abs(baseX));
      maxAbsY = Math.min(maxAbsY, margemY - Math.abs(baseY));
    }
    maxAbsX = Math.max(2, maxAbsX);
    maxAbsY = Math.max(2, maxAbsY);
    var nx = dx / maxAbsX;
    var ny = dy / maxAbsY;
    var mag = Math.sqrt(nx * nx + ny * ny);
    if (mag > 1) {
      dx /= mag;
      dy /= mag;
    }
    return { x: dx, y: dy };
  };

  NapseDot.prototype._desenharPalpebra = function (olho, fechamento, cor) {
    if (fechamento <= 0.01) return;
    var ctx = this._ctx;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(olho.cx, olho.cy, olho.rx + 0.6, olho.ry + 0.8, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = cor;
    if (fechamento >= 0.9) {
      ctx.beginPath();
      ctx.ellipse(olho.cx, olho.cy, olho.rx + 1.6, olho.ry + 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    var altura = olho.ry * 2 * fechamento;
    var yTopo = olho.cy - olho.ry;
    ctx.beginPath();
    ctx.moveTo(olho.cx - olho.rx - 2, yTopo - 2);
    ctx.lineTo(olho.cx + olho.rx + 2, yTopo - 2);
    ctx.lineTo(olho.cx + olho.rx + 2, yTopo + altura * 0.88);
    ctx.quadraticCurveTo(olho.cx, yTopo + altura * 1.05, olho.cx - olho.rx - 2, yTopo + altura * 0.88);
    ctx.closePath();
    ctx.fill();
    if (fechamento > 0.35) {
      var baixo = altura * 0.28;
      ctx.beginPath();
      ctx.moveTo(olho.cx - olho.rx - 2, olho.cy + olho.ry + 2);
      ctx.lineTo(olho.cx + olho.rx + 2, olho.cy + olho.ry + 2);
      ctx.lineTo(olho.cx + olho.rx + 2, olho.cy + olho.ry - baixo);
      ctx.quadraticCurveTo(olho.cx, olho.cy + olho.ry - baixo * 1.35, olho.cx - olho.rx - 2, olho.cy + olho.ry - baixo);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  NapseDot.prototype._desenharPupila = function (img, pup, olho, dx, dy, escala) {
    var ctx = this._ctx;
    var pad = 3;
    var sx = Math.max(0, pup.minx - pad);
    var sy = Math.max(0, pup.miny - pad);
    var sw = Math.min(TAM - sx, pup.maxx - pup.minx + 1 + pad * 2);
    var sh = Math.min(TAM - sy, pup.maxy - pup.miny + 1 + pad * 2);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(olho.cx, olho.cy, Math.max(2, olho.rx - 0.4), Math.max(2, olho.ry - 0.4), 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(pup.cx + dx, pup.cy + dy);
    ctx.scale(escala, escala);
    ctx.drawImage(img, sx, sy, sw, sh, sx - pup.cx, sy - pup.cy, sw, sh);
    ctx.restore();
  };

  NapseDot.prototype._fundoAtual = function () {
    if (this._fundoExport === "transparente") return null;
    if (this._fundoExport) return this._fundoExport;
    var fundo = this.getAttribute("fundo");
    if (!fundo || fundo === "transparente") return null;
    return fundo;
  };

  NapseDot.prototype._desenhar = function (agora) {
    var info = this._infoOlhos || this._detectar();
    if (!info || !this._imagens) return;
    var mascote = this._mascote();
    var imgs = this._imagens[mascote];
    var modo = this._modo();
    var pose = this._pose;
    var ctx = this._ctx;
    var piscada = this._valorPiscada(agora);

    ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    ctx.clearRect(0, 0, TAM, TAM);
    var fundo = this._fundoAtual();
    if (fundo) {
      ctx.fillStyle = fundo;
      ctx.fillRect(0, 0, TAM, TAM);
    }

    var parallaxX = this._olharX * 0.08;
    var parallaxY = this._olharY * 0.06;

    ctx.save();
    ctx.translate(TAM / 2 + pose.x + parallaxX, TAM / 2 + pose.y + parallaxY);
    ctx.rotate(pose.rot);
    ctx.scale(pose.escalaX, pose.escalaY);
    ctx.translate(-TAM / 2, -TAM / 2);

    var corpo = modo === "acessorios" ? imgs["corpo-acessorios"] : imgs["corpo-limpo"];
    ctx.drawImage(corpo, 0, 0, TAM, TAM);

    var olhar = this._limitarOlhar(info, this._olharX + pose.olharExtraX, this._olharY + pose.olharExtraY);
    for (var i = 0; i < 2; i++) {
      this._desenharPupila(imgs.pupilas, info.pupilas[i], info.olhos[i], olhar.x, olhar.y, pose.pupilaEscala);
    }

    var cor = MASCOTES[mascote].palpebra;
    var fechaEsq = Math.max(pose.palpebraEsq, piscada);
    var fechaDir = Math.max(pose.palpebraDir, piscada);
    if (this._estado() === "wink") fechaDir = Math.max(fechaDir, pose.palpebraDir);
    this._desenharPalpebra(info.olhos[0], fechaEsq, cor);
    this._desenharPalpebra(info.olhos[1], fechaDir, cor);
    ctx.restore();

    if (modo === "camadas") {
      ctx.save();
      ctx.translate(TAM / 2 + pose.x + parallaxX, TAM / 2 + this._acessorioY + parallaxY);
      ctx.rotate(this._acessorioRot);
      ctx.scale(pose.escalaX, pose.escalaY);
      ctx.translate(-TAM / 2, -TAM / 2);
      ctx.drawImage(imgs.acessorios, 0, 0, TAM, TAM);
      ctx.restore();
    }
  };

  NapseDot.prototype._quadro = function (ts) {
    var self = this;
    if (!this._ligado) return;
    this._raf = requestAnimationFrame(function (t) { self._quadro(t); });
    if (!this._pronto || this._falhou) return;
    if (!this._ultimoTs) this._ultimoTs = ts;
    var dt = Math.min(0.05, (ts - this._ultimoTs) / 1000);
    this._ultimoTs = ts;
    this._tempoEstado += dt;

    if (this._piscadaInicio < 0 && ts >= this._proximaPiscada) {
      this._piscadaInicio = ts;
      this._piscadaDuracao = 150;
    }

    this._olharX = lerp(this._olharX, this._alvoOlharX, LERP_OLHAR);
    this._olharY = lerp(this._olharY, this._alvoOlharY, LERP_OLHAR);
    this._atualizarPose(dt, this._tempoEstado);
    this._desenhar(ts);
  };

  NapseDot.prototype.capturarPng = function (opcoes) {
    opcoes = opcoes || {};
    var anterior = this._fundoExport;
    this._fundoExport = opcoes.transparente ? "transparente" : (opcoes.fundo || this.getAttribute("fundo") || "#F7F8FD");
    this._desenhar(performance.now());
    var url = this._canvas.toDataURL("image/png");
    this._fundoExport = anterior;
    this._desenhar(performance.now());
    return url;
  };

  NapseDot.prototype.gravarWebM = function (opcoes) {
    var self = this;
    opcoes = opcoes || {};
    var duracao = opcoes.duracao || 4000;
    var transparente = !!opcoes.transparente && vp9Disponivel();
    if (typeof MediaRecorder === "undefined" || !this._canvas.captureStream) {
      return Promise.reject(new Error("Este navegador não suporta exportação WebM."));
    }
    var mime = mimeExportacao(true);
    if (!mime) return Promise.reject(new Error("Nenhum mimeType WebM suportado neste navegador."));

    this._gravando = true;
    this._fundoExport = transparente ? "transparente" : (opcoes.fundo || this.getAttribute("fundo") || "#F7F8FD");

    return new Promise(function (resolve, reject) {
      var stream = self._canvas.captureStream(opcoes.fps || 60);
      var rec;
      try {
        rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: opcoes.bitrate || 6000000 });
      } catch (err) {
        self._gravando = false;
        self._fundoExport = null;
        reject(err);
        return;
      }
      var partes = [];
      rec.ondataavailable = function (ev) {
        if (ev.data && ev.data.size) partes.push(ev.data);
      };
      rec.onerror = function () {
        self._gravando = false;
        self._fundoExport = null;
        reject(new Error("Erro ao gravar o vídeo."));
      };
      rec.onstop = function () {
        self._gravando = false;
        self._fundoExport = null;
        stream.getTracks().forEach(function (tr) { tr.stop(); });
        var blob = new Blob(partes, { type: mime.split(";")[0] });
        if (!blob.size) reject(new Error("A gravação saiu vazia."));
        else resolve({ blob: blob, mime: mime, transparente: transparente });
      };
      rec.start(100);
      setTimeout(function () {
        if (rec.state !== "inactive") rec.stop();
      }, duracao);
    });
  };

  NapseDot.prototype.gravarSequenciaPng = function (opcoes) {
    var self = this;
    opcoes = opcoes || {};
    var duracao = opcoes.duracao || 4000;
    var fps = opcoes.fps || 12;
    var total = Math.max(1, Math.round(duracao / 1000 * fps));
    var intervalo = 1000 / fps;
    var arquivos = [];
    var anterior = this._fundoExport;
    this._fundoExport = opcoes.transparente === false ? (opcoes.fundo || "#F7F8FD") : "transparente";

    return new Promise(function (resolve, reject) {
      var i = 0;
      function quadro() {
        try {
          self._desenhar(performance.now());
          var nome = "quadro-" + String(i).padStart(3, "0") + ".png";
          arquivos.push({ nome: nome, dados: dataUrlParaBytes(self._canvas.toDataURL("image/png")) });
          i++;
          if (i >= total) {
            self._fundoExport = anterior;
            resolve(zipStore(arquivos));
            return;
          }
          setTimeout(quadro, intervalo);
        } catch (err) {
          self._fundoExport = anterior;
          reject(err);
        }
      }
      quadro();
    });
  };

  if (!global.customElements.get("napse-dot")) {
    global.customElements.define("napse-dot", NapseDot);
  }

  global.NapseDots = {
    versao: "1.0.0",
    cdn: "https://cdn.jsdelivr.net/gh/joaovictor-ctrl/napse.dots@main/napse-dots.js",
    cdnAssets: CDN_BASE,
    rawAssets: RAW_BASE,
    mascotes: MASCOTES,
    estados: ESTADOS.slice(),
    modos: MODOS.slice(),
    vp9Disponivel: vp9Disponivel,
    mimeExportacao: mimeExportacao,
    basePadrao: basePadrao
  };
})(window);
