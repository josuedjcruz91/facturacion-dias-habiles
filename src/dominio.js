// Fuente única: el generador copia estas clases literalmente al nodo Code.
export function fechaUTC(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) throw new Error('Fecha debe tener formato YYYY-MM-DD');
  const d = new Date(texto + 'T00:00:00Z');
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== texto) throw new Error('Fecha inexistente: ' + texto);
  return d;
}
export class CalendarioLaboral {
  constructor(feriados, anios) {
    if (!Array.isArray(feriados) || !Array.isArray(anios)) throw new Error('Calendario inválido');
    this.feriados = new Set(feriados.filter(f => f.global === true && Array.isArray(f.types) && f.types.includes('Public')).map(f => { fechaUTC(f.date); return f.date; }));
    this.anios = new Set(anios.map(Number));
  }
  esHabil(fecha) {
    const d = fechaUTC(fecha);
    if (!this.anios.has(d.getUTCFullYear())) throw new Error('Faltan feriados del año ' + d.getUTCFullYear());
    return ![0, 6].includes(d.getUTCDay()) && !this.feriados.has(fecha);
  }
  sumarDiasHabiles(inicio, cantidad) {
    const d = fechaUTC(inicio);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 60) throw new Error('Plazo debe ser entero entre 1 y 60');
    let restantes = cantidad;
    // La emisión es día cero; el plazo comienza el día siguiente.
    while (restantes > 0) {
      d.setUTCDate(d.getUTCDate() + 1);
      if (this.esHabil(d.toISOString().slice(0, 10))) restantes--;
    }
    return d.toISOString().slice(0, 10);
  }
}
export class Factura {
  constructor(datos) { Object.assign(this, datos); }
  validar() {
    if (this.id == null || !this.cliente) throw new Error('Factura sin ID o cliente');
    fechaUTC(this.fechaEmision);
    if (!Number.isFinite(this.monto) || this.monto <= 0) throw new Error('Monto debe ser positivo');
    if (!Number.isInteger(this.plazoDiasHabiles) || this.plazoDiasHabiles < 1 || this.plazoDiasHabiles > 60) throw new Error('Plazo inválido');
  }
  calcularVencimiento(calendario) { this.validar(); return calendario.sumarDiasHabiles(this.fechaEmision, this.plazoDiasHabiles); }
  estaVencida(calendario, hoy) { fechaUTC(hoy); return hoy > this.calcularVencimiento(calendario); }
  evaluar(calendario, hoy) {
    if (!['pendiente', 'vencida'].includes(this.estado)) throw new Error('Solo se procesan facturas pendientes o vencidas');
    return { fechaVencimiento: this.calcularVencimiento(calendario), estado: this.estaVencida(calendario, hoy) ? 'vencida' : 'pendiente', fechaEvaluacion: hoy, paisCalendario: 'US' };
  }
}
