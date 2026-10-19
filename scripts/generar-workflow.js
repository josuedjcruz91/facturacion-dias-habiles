import {readFile,mkdir,writeFile} from 'node:fs/promises';
const dominio=(await readFile('src/dominio.js','utf8')).replace(/export /g,'');
const nodes=[];const connections={};
function node(name,type,parameters,x,y=0,extra={}) {nodes.push({id:String(nodes.length+1),name,type:'n8n-nodes-base.'+type,typeVersion:type==='httpRequest'?4.2:type==='code'?2:type==='if'?2.2:type==='scheduleTrigger'?1.2:1,position:[x,y],parameters,...extra});}
function link(a,b,branch=0){connections[a]??={main:[]};connections[a].main[branch]??=[];connections[a].main[branch].push({node:b,type:'main',index:0});}
const response={response:{response:{fullResponse:true,neverError:true,responseFormat:'json'}},timeout:20000};
function http(name,url,x,extra={}){node(name,'httpRequest',{url,options:response,...extra},x,0,{onError:'continueRegularOutput'});}
function condition(name,expression,x){node(name,'if',{conditions:{options:{caseSensitive:true,typeValidation:'strict',version:2},conditions:[{id:name,leftValue:expression,rightValue:true,operator:{type:'boolean',operation:'true',singleValue:true}}],combinator:'and'},options:{}},x);}
function post(name,path,body,x,y){node(name,'httpRequest',{method:'POST',url:'http://localhost:3001/'+path,sendBody:true,specifyBody:'json',jsonBody:body,options:{timeout:20000}},x,y);}
node('Manual','manualTrigger',{},0);
node('Diario 7 AM','scheduleTrigger',{rule:{interval:[{field:'cronExpression',expression:'0 7 * * *'}]}},0,-160);
http('Leer facturas','http://localhost:3001/facturas',220);
node('Preparar calendario','code',{jsCode:`const r=$input.first().json;
if(r.error || r.statusCode!==200 || !Array.isArray(r.body)) throw new Error('JSON Server no respondió. Revise npm run server y el puerto 3001.');
const facturas=r.body.filter(f=>['pendiente','vencida'].includes(f.estado));
const anios=new Set();
for(const f of facturas){const y=Number(String(f.fechaEmision).slice(0,4));if(Number.isInteger(y)&&y>=2000&&y<=2100){anios.add(y);anios.add(y+1);}}
if(!anios.size) anios.add(Number($now.toFormat('yyyy')));
return [...anios].sort().map(anio=>({json:{anio}}));`},440);
http('Consultar feriados','={{ "https://date.nager.at/api/v3/PublicHolidays/" + $json.anio + "/US" }}',660);
node('Evaluar con clases POO','code',{jsCode:dominio+`
const respuestas=$input.all().map(i=>i.json);
const anios=$('Preparar calendario').all().map(i=>i.json.anio);
const hoy=$now.setZone('America/Costa_Rica').toISODate();
if(respuestas.some(r=>r.error||r.statusCode!==200||!Array.isArray(r.body)||!r.body.length)) return [{json:{tipo:'incidencia',facturaId:null,fecha:hoy,mensaje:'API de feriados no disponible o respuesta incompleta. No se actualizaron facturas.'}}];
const calendario=new CalendarioLaboral(respuestas.flatMap(r=>r.body),anios);
const facturas=$('Leer facturas').first().json.body.filter(f=>['pendiente','vencida'].includes(f.estado));
if(!facturas.length)return [{json:{tipo:'resumen',fecha:hoy,mensaje:'No hay facturas pendientes o vencidas'}}];
return facturas.map(datos=>{try{return {json:{tipo:'actualizar',facturaId:datos.id,...new Factura(datos).evaluar(calendario,hoy)}};}catch(e){return {json:{tipo:'incidencia',facturaId:datos.id,fecha:hoy,mensaje:e.message}};}});`},880);
condition('¿Factura válida?','={{ $json.tipo === "actualizar" }}',1100);
condition('¿Está vencida?','={{ $json.estado === "vencida" }}',1320);
for(const [name,y] of [['Marcar vencida',-100],['Actualizar vigente',100]])node(name,'httpRequest',{method:'PATCH',url:'={{ "http://localhost:3001/facturas/" + $json.facturaId }}',sendBody:true,specifyBody:'json',jsonBody:'={{ { estado: $json.estado, fechaVencimiento: $json.fechaVencimiento, fechaEvaluacion: $json.fechaEvaluacion, paisCalendario: $json.paisCalendario } }}',options:{timeout:20000}},1540,y);
condition('¿Es incidencia?','={{ $json.tipo === "incidencia" }}',1320);nodes.at(-1).position[1]=330;
post('Registrar incidencia','incidencias','={{ $json }}',1540,300);
post('Registrar sin pendientes','ejecuciones','={{ $json }}',1540,470);
link('Manual','Leer facturas');link('Diario 7 AM','Leer facturas');link('Leer facturas','Preparar calendario');link('Preparar calendario','Consultar feriados');link('Consultar feriados','Evaluar con clases POO');link('Evaluar con clases POO','¿Factura válida?');link('¿Factura válida?','¿Está vencida?',0);link('¿Factura válida?','¿Es incidencia?',1);link('¿Está vencida?','Marcar vencida',0);link('¿Está vencida?','Actualizar vigente',1);link('¿Es incidencia?','Registrar incidencia',0);link('¿Es incidencia?','Registrar sin pendientes',1);
await mkdir('n8n',{recursive:true});await writeFile('n8n/workflow-facturacion.json',JSON.stringify({name:'Facturación con días hábiles y feriados',nodes,connections,active:false,settings:{executionOrder:'v1',timezone:'America/Costa_Rica'},pinData:{}},null,2));console.log('Workflow generado con las mismas clases de src/dominio.js');
