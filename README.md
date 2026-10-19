# Facturación con días hábiles

Laboratorio en JavaScript que evalúa facturas usando días hábiles y feriados nacionales de Estados Unidos (US), consultados desde Nager.Date. Un workflow de n8n actualiza las facturas en JSON Server y registra incidencias. **Plazo — Central de facturación** permite presentar los resultados reales en un panel web local.

## Requisitos

- Node.js 20 o superior y npm.
- n8n disponible para importar y ejecutar el workflow.
- Conexión a Internet para consultar Nager.Date; no requiere token.
- Puertos locales 3001 (JSON Server) y 8080 (panel) disponibles.

## Instalación y ejecución

Desde la raíz del proyecto:

```bash
npm ci
npm test
```

Iniciar JSON Server en una terminal:

```bash
npm run server
```

Iniciar el panel en otra terminal:

```bash
npm run panel
```

Abrir **http://localhost:8080**. No usar `file://`. Si estos servicios ya están funcionando, conservarlos; no iniciar una segunda instancia. El panel no requiere herramientas de compilación, autenticación ni dependencias adicionales.

La API está disponible en http://localhost:3001/facturas y http://localhost:3001/incidencias.

## Importar el workflow en n8n

1. Abrir n8n y crear un workflow nuevo.
2. En el menú del editor, elegir **Import from File** e importar `n8n/workflow-facturacion.json`.
3. Los nodos usan `http://localhost:3001`. Si n8n está en Docker en macOS, configurar en esa instancia las URLs de JSON Server con `http://host.docker.internal:3001` para llegar al servicio del equipo anfitrión.
4. Mantener JSON Server activo y ejecutar el disparador manual del workflow.
5. Abrir el panel y presionar **Actualizar datos**. Revisar vencimientos, estados e incidencias.

El workflow también contiene un disparador diario a las 7:00, zona `America/Costa_Rica`. Activarlo solo cuando se quiera ejecutar automáticamente. Se conserva además la exportación existente `n8n/Facturación con días hábiles y feriados.json`.

**Ejecutar workflow en n8n → Actualizar datos aquí → Verificar resultados**.

## Panel de solo lectura

El panel consulta ambas colecciones exclusivamente mediante GET. Ofrece contadores, tabla, búsqueda por cliente o ID, filtro por estado, incidencias, hora de actualización, indicador de conexión e impresión de la vista filtrada. Tiene estados de carga, error y colecciones vacías, y se adapta a escritorio y móvil.

Muestra fechas y estados persistidos; no calcula vencimientos ni modifica facturas. Si falta `fechaVencimiento`, muestra “Sin calcular”. No infiere estados usando la fecha actual ni sustituye errores de conexión por datos de ejemplo. Los montos no tienen símbolo de moneda porque la base no especifica una. Las fechas se muestran sin normalizar datos inválidos.

## Comandos adicionales

| Comando | Función |
| --- | --- |
| `npm test` | Ejecuta las pruebas de dominio con el runner nativo de Node. |
| `npm run demo` | Consulta feriados reales, evalúa las facturas y escribe `evidencias/demo-real.json`. No actualiza `db.json`. |
| `npm run build:workflow` | Regenera `n8n/workflow-facturacion.json` con las clases de `src/dominio.js`. Usar únicamente al cambiar las reglas; luego reimportar en n8n. |

## Archivos de la entrega

- `src/`: clases de dominio y demo JavaScript.
- `panel/`: HTML, CSS y JavaScript puro, servidor estático nativo e instrucciones específicas.
- `db.json`: facturas, incidencias y ejecuciones del laboratorio; el workflow puede modificarlo al ejecutarse.
- `test/`: pruebas de días hábiles, fechas y validaciones.
- `n8n/`: workflow generado y exportación existente de n8n.
- `scripts/`: generador del workflow.
- [Documento de negocio](docs/logica-negocio.pdf), [versión HTML](docs/logica-negocio.html) y [guion de defensa](docs/defensa.md).
- `evidencias/demo-real.json`: evidencia existente de la consulta real de feriados, con su fecha de ejecución.
- `LEEME.md`: instrucciones originales del laboratorio.

Las facturas y los resultados corresponden al estado guardado del laboratorio; al ejecutar n8n, los estados pueden variar según la fecha de evaluación. La extensión de herencia no se implementa en esta entrega.
