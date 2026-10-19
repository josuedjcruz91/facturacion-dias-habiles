const API = 'http://localhost:3001';
const $ = (id) => document.getElementById(id);
const state = { facturas: [], incidencias: [], loaded: false, busy: false };
const number = new Intl.NumberFormat('es-CR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const labels = { pendiente: 'Pendiente', vencida: 'Vencida', pagada: 'Pagada' };
const text = (value, fallback = '—') => value === null || value === undefined || value === '' ? fallback : String(value);

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function renderInvoices() {
  const query = $('search').value.trim().toLocaleLowerCase('es');
  const status = $('status').value;
  const filtered = state.facturas.filter((invoice) =>
    (!status || invoice.estado === status) &&
    (!query || text(invoice.cliente, '').toLocaleLowerCase('es').includes(query) || text(invoice.id, '').toLocaleLowerCase('es').includes(query)));
  const rows = document.createDocumentFragment();
  for (const invoice of filtered) {
    const row = element('tr');
    row.append(element('td', text(invoice.id)), element('td', text(invoice.cliente)),
      element('td', text(invoice.fechaEmision)), element('td', text(invoice.plazoDiasHabiles)));
    row.append(element('td', text(invoice.fechaVencimiento, 'Sin calcular'), invoice.fechaVencimiento ? '' : 'uncalculated'));
    row.append(element('td', typeof invoice.monto === 'number' && Number.isFinite(invoice.monto) ? number.format(invoice.monto) : text(invoice.monto), 'amount'));
    const statusCell = element('td');
    const known = Object.hasOwn(labels, invoice.estado);
    statusCell.append(element('span', known ? labels[invoice.estado] : text(invoice.estado, 'Sin estado'), `badge${known ? ` ${invoice.estado}` : ''}`));
    row.append(statusCell);
    rows.append(row);
  }
  $('invoice-rows').replaceChildren(rows);
  $('result-count').textContent = state.loaded ? `${filtered.length} de ${state.facturas.length} facturas` : 'Sin datos disponibles';
  $('table-message').hidden = filtered.length > 0;
  $('table-message').textContent = !state.loaded ? 'No hay datos disponibles. Presioná «Actualizar datos» para reintentar.' :
    !state.facturas.length ? 'Todavía no hay facturas en la colección.' : 'No hay facturas que coincidan con la búsqueda y el estado seleccionado.';
}

function render() {
  $('total').textContent = state.facturas.length;
  for (const [id, status] of [['pending', 'pendiente'], ['overdue', 'vencida'], ['paid', 'pagada']]) {
    $(id).textContent = state.facturas.filter((invoice) => invoice.estado === status).length;
  }
  // Include any additional persisted states without inferring business rules.
  const previous = $('status').value;
  const statuses = [...new Set(['pendiente', 'vencida', 'pagada', ...state.facturas.map((invoice) => invoice.estado).filter((value) => typeof value === 'string' && value)])];
  $('status').replaceChildren(element('option', 'Todos los estados'));
  $('status').firstChild.value = '';
  for (const status of statuses) {
    const option = element('option', Object.hasOwn(labels, status) ? labels[status] : status);
    option.value = status;
    $('status').append(option);
  }
  if (statuses.includes(previous)) $('status').value = previous;
  renderInvoices();
  $('incident-count').textContent = state.incidencias.length;
  const incidents = document.createDocumentFragment();
  for (const incident of state.incidencias) {
    const card = element('article', undefined, 'incident');
    const meta = element('div', undefined, 'incident-meta');
    const invoice = state.facturas.find((item) => String(item.id) === String(incident.facturaId));
    meta.append(element('span', `Factura #${text(incident.facturaId)}${invoice ? ` · ${text(invoice.cliente)}` : ''}`), element('span', text(incident.fecha)));
    card.append(meta, element('p', text(incident.mensaje, 'Sin motivo registrado')));
    incidents.append(card);
  }
  if (!state.incidencias.length) incidents.append(element('p', 'No hay incidencias registradas.', 'empty'));
  $('incident-list').replaceChildren(incidents);
}

async function collection(name, signal) {
  const response = await fetch(`${API}/${name}`, { method: 'GET', cache: 'no-store', signal });
  if (!response.ok) throw new Error(`/${name}: HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data) || data.some((item) => !item || typeof item !== 'object' || Array.isArray(item))) {
    throw new Error(`/${name}: la respuesta no es una colección válida`);
  }
  return data;
}

async function refresh() {
  if (state.busy) return;
  state.busy = true;
  $('refresh').disabled = true;
  $('refresh').textContent = 'Consultando…';
  $('connection').className = 'connection loading';
  $('connection').textContent = 'Actualizando…';
  $('invoices').setAttribute('aria-busy', 'true');
  $('error').hidden = true;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    // Commit the snapshot only when both GET requests succeed.
    const [facturas, incidencias] = await Promise.all([collection('facturas', controller.signal), collection('incidencias', controller.signal)]);
    Object.assign(state, { facturas, incidencias, loaded: true });
    render();
    $('connection').className = 'connection';
    $('connection').textContent = 'Conectado';
    const now = new Date();
    $('last-update').textContent = `Última actualización: ${new Intl.DateTimeFormat('es-CR', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/Costa_Rica' }).format(now)} · CR`;
  } catch (error) {
    controller.abort();
    $('connection').className = 'connection offline';
    $('connection').textContent = 'Sin conexión · datos sin actualizar';
    $('error').textContent = `No se pudieron actualizar ambas colecciones de ${API}. Verificá que JSON Server esté encendido y accesible, y volvé a presionar «Actualizar datos». ${state.loaded ? 'Se conservan los datos de la última actualización exitosa; pueden estar desactualizados.' : 'No se muestran datos de ejemplo.'} Detalle: ${error.name === 'AbortError' ? 'tiempo de espera agotado (10 segundos)' : error.message}.`;
    $('error').hidden = false;
    if (!state.loaded) {
      renderInvoices();
      $('incident-list').replaceChildren(element('p', 'No se pudieron consultar las incidencias.', 'empty'));
    }
  } finally {
    clearTimeout(timer);
    state.busy = false;
    $('refresh').disabled = false;
    $('refresh').textContent = '↻ Actualizar datos';
    $('invoices').setAttribute('aria-busy', 'false');
  }
}

$('search').addEventListener('input', renderInvoices);
$('status').addEventListener('change', renderInvoices);
$('refresh').addEventListener('click', refresh);
$('print').addEventListener('click', () => window.print());
refresh();
