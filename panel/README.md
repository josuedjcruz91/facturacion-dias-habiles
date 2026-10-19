# Plazo — Central de facturación

Desde la raíz del proyecto, ejecutá `npm run panel` y abrí **http://localhost:8080**. Requiere Node >=20, sin instalaciones adicionales. No abrir mediante `file://`.

Mantené n8n y JSON Server funcionando. El panel consulta exclusivamente mediante GET `http://localhost:3001/facturas` y `/incidencias`. Si JSON Server no está iniciado, usá el comando existente `npm run server` en otra terminal.

Para exponer: **Ejecutar workflow en n8n → Actualizar datos aquí → Verificar resultados**. La búsqueda y el filtro se combinan; los contadores reflejan toda la colección. Imprimir reporte imprime la vista filtrada y las incidencias. La hora de actualización usa la zona de Costa Rica.

Se muestran los estados y fechas guardados, sin calcular vencimientos ni deducir estados. Las fechas se mantienen en formato AAAA-MM-DD para no normalizar fechas inválidas. Si falta el vencimiento aparece “Sin calcular”. Los montos se formatean sin símbolo de moneda porque el origen no especifica una.

Ambas colecciones deben responder correctamente para actualizar el panel y su hora. Ante un error se muestra una advertencia; si hubo una lectura exitosa previa, se conserva y se identifica como desactualizada. No hay datos de ejemplo ni cambios a la base. Las solicitudes tienen un límite de 10 segundos; el botón permite reintentar.

El servidor solo publica los tres archivos públicos del panel; no expone `db.json`, el workflow ni archivos del proyecto. Si 8080 está ocupado, identificá el proceso con `lsof -nP -iTCP:8080 -sTCP:LISTEN` antes de decidir qué hacer. No se termina automáticamente ningún proceso.
