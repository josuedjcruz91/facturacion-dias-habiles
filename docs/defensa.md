# Guion individual de defensa

1. Problema: una factura no debe vencer antes de completar el plazo pactado de días laborables.
2. Mostrar JSON Server y señalar las facturas de demostración.
3. Ejecutar npm test y npm run demo. Explicar CalendarioLaboral y Factura.
4. Mostrar que scripts/generar-workflow.js inserta las mismas clases en Code.
5. Ejecutar Manual en n8n; seguir GET facturas, HTTP de feriados, Code, IF y PATCH.
6. Recargar /facturas: vencimientos y estados persistidos.
7. Abrir /incidencias: factura con fecha inválida. Demostrar caída externa con URL temporal errónea.
8. Concluir: el reto fue integrar fechas, años distintos y el formato de items de n8n. UTC evita que una conversión horaria cambie el día.

Preguntas frecuentes:
- ¿Por qué US? Empresa ejemplo que aplica feriados nacionales estadounidenses; no representa legislación de Costa Rica.
- ¿Se cuenta el día de emisión? No, es día cero.
- ¿Vence ese mismo día? Permanece pendiente hasta finalizar su fecha de vencimiento; al día siguiente es vencida.
- ¿Qué pasa si está pagada? No se procesa.
- ¿Qué pasa al cruzar de año? Se consultan el año de emisión y el siguiente; plazo máximo de 60 días hábiles.
- ¿Repetir cambia la fecha? No, se recalcula desde la emisión original; no acumula días.
- ¿Puede actualizar algunas y fallar después? Sí. JSON Server no ofrece transacciones; las actualizaciones son deterministas y pueden reintentarse. Para producción se requiere base transaccional y auditoría ampliada.
