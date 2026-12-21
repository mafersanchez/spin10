// Cámara: postura sentada/de pie y giro con la cabeza para el Race Lab.
// Lógica extraída de postura.html (pruebas del 15 y 20 de diciembre): MediaPipe Pose lite,
// clasificación por ALTURA de nariz y hombros normalizada entre las dos calibraciones,
// mediana de 0,5 s con histéresis 0,4/0,6, y giro = cabeza respecto al centro de los hombros
// (0,4 anchos de hombro = 100 %). No se guarda imagen ni vídeo: solo números derivados.

const MP_VER = '1.4.0';
const MP_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}`;
const MODELO = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const FEAT = ['hombros', 'nariz', 'caderas', 'anchoHombros'];
export const ESCALA_GIRO = 0.4;
export const UMBRAL_GIRO = 0.25; // |giro| bajo esto = neutro
const CLAVE = 'chimera.lab.calibCamara';

const media = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const desv = (a) => { const m = media(a); return Math.sqrt(media(a.map((x) => (x - m) ** 2))); };
const mediana = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };

function rasgos(L) {
  const v = (i) => L[i].visibility ?? 1, mid = (a, b) => ({ x: (L[a].x + L[b].x) / 2, y: (L[a].y + L[b].y) / 2, v: Math.min(v(a), v(b)) });
  const sh = mid(11, 12), hp = mid(23, 24);
  return {
    hombros: sh.v > 0.5 ? 1 - sh.y : null,
    nariz: v(0) > 0.5 ? 1 - L[0].y : null,
    caderas: hp.v > 0.5 ? 1 - hp.y : null,
    anchoHombros: sh.v > 0.5 ? Math.hypot(L[11].x - L[12].x, L[11].y - L[12].y) : null,
    cabezaX: sh.v > 0.5 && v(0) > 0.5 ? (sh.x - L[0].x) / Math.max(0.01, Math.abs(L[11].x - L[12].x)) : null,
  };
}

export class Camara {
  constructor(video, lienzo) {
    this.video = video; this.lienzo = lienzo;
    this.pose = null; this.stream = null; this.lastVid = -1; this.fps = 0; this._n = 0; this._t = 0;
    this.f = null; this.ventana = []; this.detect = null; this.score = null; this.vol = null; this.ultimaPersona = 0;
    this.calib = null; this.calBuf = null; this.fase = null;
    try { this.calib = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) {}
    this.onCuadro = () => {};
  }
  get encendida() { return !!this.stream; }

  async encender(facingMode = 'user') {
    if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
    this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    this.video.srcObject = this.stream; await this.video.play();
    if (!this.pose) {
      const { FilesetResolver, PoseLandmarker } = await import(MP_URL + '/vision_bundle.mjs');
      const fs = await FilesetResolver.forVisionTasks(MP_URL + '/wasm');
      const opts = (d) => ({ baseOptions: { modelAssetPath: MODELO, delegate: d }, runningMode: 'VIDEO', numPoses: 1 });
      try { this.pose = await PoseLandmarker.createFromOptions(fs, opts('GPU')); } catch (e) { this.pose = await PoseLandmarker.createFromOptions(fs, opts('CPU')); }
      this.CONEX = PoseLandmarker.POSE_CONNECTIONS;
    }
    const loop = (now) => { if (!this.stream) return; this._cuadro(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  apagar() { this.stream?.getTracks().forEach((t) => t.stop()); this.stream = null; }

  _cuadro(now) {
    const v = this.video;
    if (!this.pose || v.readyState < 2 || v.currentTime === this.lastVid) return;
    this.lastVid = v.currentTime;
    const L = this.pose.detectForVideo(v, now).landmarks?.[0];
    this.f = L ? rasgos(L) : null;
    if (this.f) this.ultimaPersona = now;
    if (this.calBuf && this.fase && this.f) this.calBuf[this.fase].push(this.f);
    this._clasificar(now);
    this._dibujar(L);
    this._n++; if (now - this._t > 1000) { this.fps = (this._n * 1000) / (now - this._t); this._n = 0; this._t = now; }
    this.onCuadro();
  }

  _clasificar(now) {
    const c = this.calib;
    if (!c) { this.detect = null; this.score = null; this.vol = null; return; }
    const sc = c.usadas.map((k) => { const x = this.f?.[k], r = c.rasgos[k]; return x == null ? null : (x - r.sentada) / (r.dePie - r.sentada); }).filter((v) => v != null);
    this.ventana.push({ n: now, x: sc.length ? media(sc) : null });
    while (this.ventana.length && this.ventana[0].n < now - 500) this.ventana.shift();
    const xs = this.ventana.map((w) => w.x).filter((v) => v != null);
    if (!xs.length) { this.detect = null; this.score = null; }
    else {
      this.score = mediana(xs);
      if (this.detect == null) this.detect = this.score >= 0.5 ? 'de pie' : 'sentada';
      else if (this.detect === 'sentada' && this.score > 0.6) this.detect = 'de pie';
      else if (this.detect === 'de pie' && this.score < 0.4) this.detect = 'sentada';
    }
    const cx = this.f?.cabezaX;
    this.vol = cx == null || c.centroCabeza == null ? null : Math.max(-1.5, Math.min(1.5, (cx - c.centroCabeza) / ESCALA_GIRO));
  }

  /** Lectura actual en el formato del laboratorio. */
  lectura(now = performance.now()) {
    const sinPersona = now - this.ultimaPersona > 500;
    let postura = 'indeterminate', confianza = null;
    if (this.calib && this.detect && this.score != null && !sinPersona) {
      confianza = Math.min(1, Math.abs(this.score - 0.5) * 2);
      postura = confianza < 0.2 ? 'indeterminate' : this.detect === 'de pie' ? 'standing' : 'seated';
    }
    const vol = sinPersona ? null : this.vol;
    const giro = vol == null ? 'indeterminado' : vol < -UMBRAL_GIRO ? 'izquierda' : vol > UMBRAL_GIRO ? 'derecha' : 'neutro';
    return { postura, posturaConfianza: confianza, posturaScore: this.score, giro, giroValor: vol, fps: this.fps, calibrada: !!this.calib, persona: !sinPersona };
  }

  /* ---- Calibración: sentada (también mide el centro de la cabeza) y de pie ---- */
  empezarFase(fase) { if (!this.calBuf) this.calBuf = { sentada: [], 'de pie': [] }; this.calBuf[fase] = []; this.fase = fase; }
  terminarCalibracion() {
    const S = this.calBuf?.sentada ?? [], D = this.calBuf?.['de pie'] ?? [];
    this.fase = null; this.calBuf = null;
    const out = {}; let best = null;
    for (const f of FEAT) {
      const s = S.map((x) => x[f]).filter((x) => x != null), d = D.map((x) => x[f]).filter((x) => x != null);
      if (s.length < 10 || d.length < 10) continue;
      const ms = media(s), md = media(d), sep = Math.abs(md - ms) / (desv(s) + desv(d) + 1e-4);
      out[f] = { sentada: ms, dePie: md, separacion: +sep.toFixed(2) };
      if (!best || sep > out[best].separacion) best = f;
    }
    if (!best) throw new Error('La calibración no vio bien a la persona. Ajusta la tablet para que se vean cabeza y hombros y repite.');
    let usadas = ['nariz', 'hombros'].filter((f) => out[f] && out[f].separacion >= 1.5);
    if (!usadas.length) usadas = [best];
    const cabezas = S.map((x) => x.cabezaX).filter((x) => x != null);
    this.calib = { version: 'spin10-postura-v1', fecha: new Date().toISOString(), usadas, rasgos: out, centroCabeza: cabezas.length > 5 ? mediana(cabezas) : null, separacion: Math.max(...usadas.map((f) => out[f].separacion)) };
    this.detect = null; this.ventana = [];
    try { localStorage.setItem(CLAVE, JSON.stringify(this.calib)); } catch (e) {}
    return this.calib;
  }
  olvidarCalibracion() { this.calib = null; try { localStorage.removeItem(CLAVE); } catch (e) {} }

  _dibujar(L) {
    const c = this.lienzo; if (!c) return;
    const v = this.video; c.width = v.videoWidth || 640; c.height = v.videoHeight || 480;
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); if (!L) return;
    const P = (i) => [L[i].x * c.width, L[i].y * c.height];
    g.lineWidth = 4; g.strokeStyle = '#5E9D9C';
    for (const { start, end } of this.CONEX) { if (start < 11 || (L[start].visibility ?? 1) < 0.5 || (L[end].visibility ?? 1) < 0.5) continue; g.beginPath(); g.moveTo(...P(start)); g.lineTo(...P(end)); g.stroke(); }
    g.fillStyle = '#C08B4E'; for (const i of [0, 11, 12]) { if ((L[i].visibility ?? 1) < 0.5) continue; g.beginPath(); g.arc(...P(i), 7, 0, 7); g.fill(); }
  }
}
