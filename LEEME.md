# Facturación con días hábiles

Empresa de ejemplo con calendario nacional de Estados Unidos (US). La API Nager.Date no requiere token. El puerto 3001 evita conflicto con el proyecto BCCR.

## Arranque desde cero

1. Descomprimir el ZIP y abrir la carpeta FacturacionDiasHabiles en VS Code.
2. Abrir terminal en esa carpeta. Ejecutar `npm install`.
3. Ejecutar `npm test` y `npm run demo`. La demo consulta feriados reales y guarda evidencia en `evidencias/demo-real.json`.
4. Ejecutar `npm run server` y dejar esa terminal abierta.
5. Abrir http://localhost:3001/facturas para comprobar la base.
6. En el n8n que ya tenés abierto, importar `n8n/workflow-facturacion.json` como workflow nuevo.
7. Ejecutar desde Manual. Las URLs ya usan localhost:3001. Si n8n está en Docker, sustituir únicamente esa base por http://host.docker.internal:3001.
8. Recargar /facturas y abrir http://localhost:3001/incidencias para ver resultados.
9. Publicar/activar el workflow solamente después de revisar la ejecución manual.

## Qué deberías ver

- Factura 1: vencida al evaluar el 19 de octubre de 2026.
- Factura 2: pendiente al evaluar esa misma fecha.
- Factura 3: vencimiento 2026-12-30; omite Navidad y fin de semana.
- Factura 4: vencimiento 2027-01-05; omite Año Nuevo y fin de semana.
- Factura 5: fecha imposible, queda intacta y se registra una incidencia.
- Factura 6: pagada, queda intacta.

Los estados cambian con la fecha real de evaluación. Las fechas de vencimiento de las facturas 3 y 4 son fijas.

## Demostrar errores

Para simular caída externa, cambiar temporalmente la URL de Consultar feriados por https://date.nager.at/api/v3/RutaInexistente. Ejecutar: debe generar incidencia sin actualizar facturas. Restaurar la URL después.

La factura 5 ya demuestra un dato incompleto/inválido sin tumbar el procesamiento de las demás.

Si JSON Server no está disponible, Leer facturas/Preparar calendario detiene el flujo con un error claro. No puede persistirse una incidencia en la misma base que está caída; el error queda en la ejecución n8n.

No usar datos ficticios como evidencia de consulta externa: la demo guarda el JSON realmente obtenido de Nager.Date. Guardá también capturas de tu ejecución n8n para defenderla.

## Clases y nodo Code

Editar reglas solo en src/dominio.js. Después ejecutar `npm run build:workflow` y reimportar el JSON. El generador inserta literalmente las clases en el nodo Code: no hay dos implementaciones de las reglas.

## Entrega Git

Crear repositorio vacío en GitHub y ejecutar desde esta carpeta:

```bash
git init
git add .
git commit -m "feat: facturacion con dias habiles y n8n"
git branch -M main
git remote add origin URL_DE_TU_REPOSITORIO
git push -u origin main
```

El documento de negocio está en docs/logica-negocio.html: abrir en Chrome y usar Imprimir → Guardar como PDF. Revisarlo y adaptarlo a tus palabras antes de entregarlo. El guion de defensa está en docs/defensa.md.
