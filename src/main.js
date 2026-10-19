import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { Factura, CalendarioLaboral } from './dominio.js';
const { facturas } = JSON.parse(await readFile(new URL('../db.json', import.meta.url)));
const anios = [...new Set(facturas.flatMap(f => [Number(f.fechaEmision.slice(0,4)), Number(f.fechaEmision.slice(0,4))+1]))];
const feriados = [];
for (const anio of anios) {
  const r = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${anio}/US`, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('API de feriados HTTP ' + r.status);
  const datos = await r.json();
  if (!Array.isArray(datos) || !datos.length) throw new Error('API sin datos');
  feriados.push(...datos);
}
const calendario = new CalendarioLaboral(feriados, anios);
const hoy = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Costa_Rica',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const resultados = facturas.filter(f=>['pendiente','vencida'].includes(f.estado)).map(d => {
  try { return {id:d.id, cliente:d.cliente, ...new Factura(d).evaluar(calendario,hoy)}; }
  catch(e) { return {id:d.id,error:e.message}; }
});
console.table(resultados);
await mkdir('evidencias', {recursive:true});
await writeFile('evidencias/demo-real.json',JSON.stringify({hoy,fuente:'Nager.Date',anios,feriados,resultados},null,2));
console.log('Evidencia real guardada en evidencias/demo-real.json');
