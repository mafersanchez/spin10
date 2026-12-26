// Sensores Bluetooth para el Race Lab. Lógica extraída de index.html (Spin 10 v4):
// mismo parseo CSC, mismo cálculo de rpm (vueltas en ~4 s / tiempo entre eventos de biela),
// mismos 3 s sin datos = "sin señal" y reconexión automática.
// Estados de una señal: 'desconectada' | 'conectando' | 'valida' | 'obsoleta' (conectada pero sin datos recientes).

export const SIN_SENAL_MS = 3000;
export const RUEDA_M = 2.096; // circunferencia por defecto (700x23) para la velocidad de rueda, solo contexto
export const hayBluetooth = () => typeof navigator !== 'undefined' && !!navigator.bluetooth;

class SensorBLE {
  constructor(servicio, caracteristica, nombre) {
    this.servicio = servicio; this.car = caracteristica; this.nombre = nombre;
    this.dispositivo = null; this.conectado = false; this.conectando = false; this.ultimo = 0;
    this.onCambio = () => {};
  }
  get estado() {
    if (this.conectando) return 'conectando';
    if (!this.conectado) return 'desconectada';
    return performance.now() - this.ultimo > SIN_SENAL_MS ? 'obsoleta' : 'valida';
  }
  async conectar() {
    if (!hayBluetooth()) throw new Error('Este navegador no tiene Web Bluetooth. Usa Chrome en Android o escritorio.');
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [this.servicio] }] });
    this.dispositivo = dev; this.nombreDispositivo = dev.name || this.nombre;
    const go = async () => {
      this.conectando = true; this.onCambio();
      const s = await dev.gatt.connect();
      const c = await (await s.getPrimaryService(this.servicio)).getCharacteristic(this.car);
      c.addEventListener('characteristicvaluechanged', (e) => { this.ultimo = performance.now(); this.recibir(e.target.value, this.ultimo); });
      await c.startNotifications();
      this.conectando = false; this.conectado = true; this.onCambio();
    };
    const reintentar = () => setTimeout(() => go().catch(() => { this.conectando = false; this.onCambio(); reintentar(); }), Math.max(1500, (this._sinReconectarHasta || 0) - performance.now()));
    dev.addEventListener('gattserverdisconnected', () => {
      this.conectado = false; this.onCambio();
      if (this._cerrado) return;
      reintentar();
    });
    try { await go(); } catch (e) { this.conectando = false; this.onCambio(); throw e; }
  }
  desconectar() { this._cerrado = true; try { this.dispositivo?.gatt?.disconnect(); } catch (e) {} }
  /** Prueba A02: corta de verdad la conexión Bluetooth y no reconecta hasta pasados ms. */
  cortar(ms = 10000) { if (!this.dispositivo) return false; this._sinReconectarHasta = performance.now() + ms; try { this.dispositivo.gatt.disconnect(); } catch (e) { return false; } return true; }
}

/** Cadencia (Wahoo CADENCE u otro CSC con datos de biela). */
export class SensorCadencia extends SensorBLE {
  constructor() {
    super('cycling_speed_and_cadence', 'csc_measurement', 'Cadencia');
    this.vueltas = 0; this.evT = 0; this.crank = null; this.pk = []; this.rpmPrev = null;
  }
  recibir(v, now) {
    const f = v.getUint8(0); let i = 1;
    if (f & 1) i += 6;
    if (!(f & 2)) return;
    const r = v.getUint16(i, true), t = v.getUint16(i + 2, true);
    if (this.crank) {
      const dr = (r - this.crank.r + 65536) % 65536, dt = (t - this.crank.t + 65536) % 65536;
      if (dr < 1500) { this.vueltas += dr; this.evT += dt; }
    }
    this.crank = { r, t };
    this.pk.push({ n: now, r: this.vueltas, e: this.evT });
    while (this.pk.length && this.pk[0].n < now - 6000) this.pk.shift();
  }
  /** rpm observada, o null si no hay dato válido (sin señal o desconectada). 0 = dejó de pedalear. */
  rpm(now = performance.now()) {
    if (!this.conectado || !this.pk.length || now - this.ultimo > SIN_SENAL_MS) return null;
    const pk = this.pk, p = pk[pk.length - 1]; let q = null;
    for (const x of pk) { if (x.n >= now - 4500 && x.r < p.r) { q = x; break; } }
    let x;
    if (!q) x = p.n - pk[0].n > 2500 ? 0 : this.rpmPrev;
    else {
      const de = (p.e - q.e) / 1024;
      x = de <= 0 ? this.rpmPrev : ((p.r - q.r) / de) * 60;
      if (x > 200) x = this.rpmPrev;
    }
    this.rpmPrev = x ?? null;
    return this.rpmPrev;
  }
}

/** Velocidad de rueda (Wahoo SPEED). Solo contexto: no entra al modelo. */
export class SensorVelocidad extends SensorBLE {
  constructor() { super('cycling_speed_and_cadence', 'csc_measurement', 'Velocidad'); this.w = null; this.hist = []; }
  recibir(v, now) {
    const f = v.getUint8(0);
    if (!(f & 1)) return;
    const rev = v.getUint32(1, true), t = v.getUint16(5, true);
    if (this.w) {
      const dr = rev - this.w.rev, dt = ((t - this.w.t + 65536) % 65536) / 1024;
      if (dr >= 0 && dr < 100) this.hist.push({ n: now, dr, dt });
    }
    this.w = { rev, t };
    while (this.hist.length && this.hist[0].n < now - 4000) this.hist.shift();
  }
  kmh(now = performance.now()) {
    if (this.estado !== 'valida') return null;
    const dr = this.hist.reduce((s, h) => s + h.dr, 0), dt = this.hist.reduce((s, h) => s + h.dt, 0);
    return dt > 0 ? (dr * RUEDA_M / dt) * 3.6 : 0;
  }
}

/** Pulso (TICKR X, Garmin en modo broadcast…). Solo contexto. */
export class SensorPulso extends SensorBLE {
  constructor() { super('heart_rate', 'heart_rate_measurement', 'Pulso'); this.valor = null; }
  recibir(v) { const f = v.getUint8(0); this.valor = f & 1 ? v.getUint16(1, true) : v.getUint8(1); }
  lpm() { return this.estado === 'valida' ? this.valor : null; }
}
