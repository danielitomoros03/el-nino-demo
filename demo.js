const art='<svg viewBox="0 0 250 220" aria-hidden="true"><circle cx="176" cy="99" r="67" fill="#ffaf65"/>'+Array.from({length:12},(_,i)=>'<path d="M0 '+(153+i*9)+' q70 -65 140 -25 t130 -12" fill="none" stroke="#103e45" stroke-width="10"/><path d="M0 '+(153+i*9)+' q70 -65 140 -25 t130 -12" fill="none" stroke="#68cbb7" stroke-width="2"/>').join('')+'</svg>'
const agencies=[
 ['INAMEH','Clima y temperatura urbana','Boletín climático'],
 ['Energía Eléctrica / CORPOELEC','Generación y ahorro','Mantenimiento eléctrico'],
 ['MINAGUAS / Hidroven','Abastecimiento de agua','Distribución por cisternas'],
 ['MINEC · Ambiente','Focos, superficie, residuos y 0800-AMBIENT','Jornada ambiental'],
 ['Bomberos Forestales','Estado de los incendios','Despliegue de brigadas'],
 ['INPARQUES','Superficie afectada dentro de ABRAE','Patrullaje'],
 ['Ministerio de Salud','Dengue y atenciones por calor','Control de criaderos'],
 ['Protección Civil','Vigilancia territorial','Inspección preventiva'],
 ['VEN 911','Avisos recibidos','Coordinación de respuesta']]
const blocks=['Clima','Agua y energía','Ambiente, incendios y residuos','Ciudades y salud','Respuesta y población']
const states='Amazonas|Anzoátegui|Apure|Aragua|Barinas|Bolívar|Carabobo|Cojedes|Delta Amacuro|Distrito Capital|Falcón|Guárico|La Guaira|Lara|Mérida|Miranda|Monagas|Nueva Esparta|Portuguesa|Sucre|Táchira|Trujillo|Yaracuy|Zulia|Guayana Esequiba|Dependencias Federales'.split('|')
const outlook=['Sin perspectiva','Mejora','Se mantiene','Empeora']
const high=(a,b)=>v=>v>=b?2:v>=a?1:0, low=(a,b)=>v=>v<a?2:v<b?1:0
const fields=[]
function add(id,owner,block,label,unit,old,value,test,options){
 fields.push({id,owner,block,label,unit,old,value,test,options,forecast:0})
}
add('phase',0,0,'Estado de El Niño','',3,4,high(2,4),['Neutral','Vigilancia','Activo débil','Activo moderado','Activo fuerte','Activo muy fuerte'])
add('rain',0,0,'Lluvia frente a lo normal','%',68,52,low(50,80))
add('temp',0,0,'Temperatura máxima','°C',36,38.4,high(35,38))
add('heat',0,3,'Índice de calor urbano','°C',39,43,high(32,41))
add('guri',1,1,'Cota de Guri','msnm',253,251,low(248,255))
add('power',1,1,'Participación termoeléctrica','%',30,33)
add('saving',1,1,'Ahorro eléctrico · meta 10 %','%',8,11,low(5,10))
add('water',2,1,'Embalses de agua potable','%',56,50,low(40,60))
add('cities',2,3,'Ciudades con restricción de agua','',2,4,high(1,6))
add('spots',3,2,'Focos de calor','',50,65,high(51,76))
add('area',3,2,'Superficie total afectada por incendios','ha',600,720,v=>v>900?2:v>600?1:0)
add('sites',3,2,'Sitios de disposición con quema activa','',1,2,high(1,4))
add('calls',3,4,'Avisos del 0800-AMBIENT','',12,19)
add('out',4,2,'Incendios extinguidos','',14,16)
add('control',4,2,'Incendios controlados','',3,6)
add('fight',4,2,'En combate al cierre','',3,2,high(1,6))
add('park',5,2,'Superficie dentro de ABRAE','ha',90,110)
add('dengue',6,3,'Dengue · zona del canal endémico','',1,2,high(2,3),['Éxito','Seguridad','Alarma','Epidemia'])
add('care',6,3,'Atenciones por calor y deshidratación','',18,30,high(19,28))
add('watch',7,4,'Entidades bajo vigilancia','',3,5,high(1,6))
add('ven',8,4,'Avisos del 911','',20,25)
let watched=['Falcón','Guárico','Lara','Zulia','Aragua']
const by=id=>fields.find(f=>f.id===id)
by('rain').forecast=3;by('temp').forecast=2
const own=i=>fields.filter(f=>f.owner===i)
const status=agencies.map((a,i)=>i===8?'Borrador':'Reportado')
const actions=agencies.map(a=>a[2])
const fmt=(f,v=f.value)=>v===null?'Sin dato':f.options?f.options[v]:v.toLocaleString('es-VE')+' '+f.unit
const sum=(...nums)=>nums.includes(null)?'Sin dato':nums.reduce((a,b)=>a+b,0)
const total=(...ids)=>sum(...ids.map(id=>by(id).value))
const level=f=>f.value===null?-2:f.test?f.test(f.value):-1
const badge=n=>'<span class="'+['pill','pill','ok','warn','hot'][n+2]+'">'+['Sin dato','Informativo','Normal','Atención','Crítico'][n+2]+'</span>'
const options=(arr,v)=>arr.map((s,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+s+'</option>').join('')
const role=document.querySelector('#role'),sheet=document.querySelector('#sheet'),nav=document.querySelector('nav')
role.innerHTML=options(['MINEC · Secretaría Ejecutiva',...agencies.map(a=>a[0])],0)
const hero=(title,text)=>'<div class="hero">'+art+'<div class="tag">Venezuela · 11 al 17 ene 2027</div><h1>'+title+'</h1><p>'+text+'</p></div>'
function group(i){
 const list=fields.filter(f=>f.block===i).sort((a,b)=>level(b)-level(a))
 const top=list[0], missing=list.filter(f=>f.value===null).length
 const n=level(top)<0?-2:level(top)
 return {list,summary:'<span><b>'+blocks[i]+'</b><small>'+(n<0?'Sin nivel calculable':top.label+' · '+fmt(top))+(missing?' · '+missing+' sin dato':'')+'</small></span>'+badge(n),n}
}
function directory(){
 return '<section><h2>Responsables de la semana</h2><p class="sub">Selecciona un organismo para consultar su reporte y probar su formulario.</p><br><div class="cards">'+agencies.map(([name,scope],i)=>'<button onclick="openRole('+i+')"><span class="'+(status[i]==='Reportado'?'ok':'warn')+'">'+status[i]+'</span>'+name+'<small>'+scope+' · '+own(i).length+' campos</small></button>').join('')+'</div></section>'
}
function overview(){
 const count=blocks.filter((_,i)=>group(i).n===2).length
 return hero('El Niño · '+fmt(by('phase')),count+' de 5 bloques en nivel crítico. '+status.filter(s=>s==='Reportado').length+' de 9 reportes completos.')+
 '<section><h2>Panorama nacional</h2>'+blocks.map((_,i)=>'<button style="width:100%;text-align:left" class="row" onclick="page(2,'+i+')">'+group(i).summary+' ›</button>').join('')+
 '<button class="primary" onclick="page(2)">Ver métricas</button></section>'+directory()
}
function metrics(open){
 return hero('Métricas semanales','Semana anterior y actual · Umbrales referenciales')+'<section>'+blocks.map((name,i)=>{
 const g=group(i)
 return '<details '+(i===open?'open':'')+'><summary>'+g.summary+'</summary>'+g.list.map(f=>'<div class="metric"><div class="row"><b>'+f.label+'</b>'+badge(level(f))+'</div>'+[f.old,f.value].map((v,j)=>'<div class="compare"><span>'+(j?'Actual':'Anterior')+'</span><div>'+(!f.options&&v!==null&&Math.min(f.old,f.value)>=0?'<i style="width:'+100*v/Math.max(f.old,f.value,1)+'%"></i>':'')+'</div><strong>'+fmt(f,v)+'</strong></div>').join('')+'<small>'+agencies[f.owner][0]+' · '+outlook[f.forecast]+'</small></div>').join('')+'</details>'
 }).join('')+'</section>'+response()
}
function response(){
 return '<section><h2>Respuesta institucional</h2>'+actions.map((a,i)=>'<div class="row"><span>'+agencies[i][0]+'</span><small>'+a+' · '+status[i]+'</small></div>').join('')+'</section>'
}
function bulletin(){
 return hero('El Niño · '+fmt(by('phase')),'Boletín semanal nacional · Simulación')+
 '<section><h2>¿Qué cambió?</h2>'+blocks.map((_,i)=>{const g=group(i),f=g.list[0];return '<div class="row">'+g.summary+'<small>'+(g.n>=0?'Antes · '+fmt(f,f.old):'')+'</small></div>'}).join('')+
 '<h2>Vigilancia territorial</h2><p>'+(by('watch').value===null?'Sin dato':watched.join(' · ')||'Sin entidades bajo vigilancia')+'</p>'+
 '<p>Incendios atendidos · '+total('out','control','fight')+'　|　Avisos recibidos · '+total('calls','ven')+'</p>'+
 '<h2>Próximas 2 a 4 semanas · INAMEH</h2><p>Lluvias · '+outlook[by('rain').forecast]+'　 Temperatura · '+outlook[by('temp').forecast]+'</p>'+
 '<h2>Acciones reportadas</h2><p>'+actions.map((a,i)=>status[i]==='Reportado'&&a!=='Sin acciones'?agencies[i][0]+' · '+a:'').filter(Boolean).join('<br>')+'</p></section>'+
 '<div class="notice"><b>Recomendación de ejemplo</b> · Ahorre agua y electricidad. Reporte incendios o quemas al 0800-AMBIENT o al 911.</div><div class="stamp">DATOS FICTICIOS · NO PUBLICAR · '+status.filter(s=>s==='Reportado').length+'/9 REPORTES COMPLETOS</div><section><small>Las cifras incluyen borradores. Cada ente responde por sus datos. MINEC consolida.</small><button class="primary" onclick="print()">Imprimir o guardar en PDF</button></section>'
}
function input(f){
 if(f.id==='watch')return '<fieldset><legend>Selecciona las entidades bajo vigilancia</legend><div class="checks">'+states.map(s=>'<label><input type="checkbox" name="state" value="'+s+'" '+(watched.includes(s)?'checked':'')+'>'+s+'</label>').join('')+'<label><input type="checkbox" id="unknown" '+(f.value===null?'checked':'')+'>Sin dato</label></div></fieldset>'
 const min=['temp','heat','saving'].includes(f.id)?'':' min="0"'
 return '<label class="row"><span>'+f.label+' '+f.unit+'</span>'+(f.options?'<select id="'+f.id+'"><option value="">Sin dato</option>'+options(f.options,f.value)+'</select>':'<input id="'+f.id+'" type="number" step="'+(f.unit?'any':'1')+'" inputmode="'+(f.unit?'decimal':'numeric')+'" '+min+(['water','power','saving'].includes(f.id)?' max="100"':'')+' value="'+(f.value??'')+'" placeholder="Sin dato">')+'</label>'
}
function form(i){
 const a=agencies[i],choices=[a[2],'Monitoreo','Jornada de prevención','Sin acciones']
 sheet.innerHTML=hero(a[0],a[1])+'<section><h2>Reporte semanal</h2><p class="sub">Corte del domingo 17 · Datos ficticios editables. Vacío significa sin dato. Escribe 0 si el resultado fue cero.</p><form>'+own(i).map(input).join('')+'<div id="calc" aria-live="polite"></div><label class="row"><span>Acción principal</span><select id="action">'+options(choices,choices.indexOf(actions[i]))+'</select></label><details><summary>Perspectiva · 2 a 4 semanas</summary><label class="row">Aplicar a todos<select id="all"><option value="">Elegir</option>'+options(outlook,-1)+'</select></label>'+own(i).map(f=>'<label class="row"><span>'+f.label+'</span><select id="p'+f.id+'">'+options(outlook,f.forecast)+'</select></label>').join('')+'</details><button class="primary">Simular entrega a Secretaría →</button></form></section><div class="notice">Los cambios duran hasta recargar la página. No se envían datos.</div>'
 const el=id=>document.getElementById(id), selected=()=>Array.from(sheet.querySelectorAll('[name=state]:checked'),e=>e.value)
 const read=f=>f.id==='watch'?(el('unknown').checked?null:selected().length):el(f.id).value===''?null:Number(el(f.id).value)
 el('all').onchange=e=>{if(e.target.value!=='')own(i).forEach(f=>el('p'+f.id).value=e.target.value)}
 function calc(){
 if(i===7)sheet.querySelectorAll('[name=state]').forEach(e=>e.disabled=el('unknown').checked)
 el('calc').textContent=i===4?'Total atendidos · '+sum(...own(i).map(read)):i===7?'Entidades · '+(read(by('watch'))??'Sin dato'):i===5?'Total nacional de referencia · '+fmt(by('area')):''
 }
 const form=sheet.querySelector('form')
 form.oninput=()=>{if(i===3||i===5)el(i===3?'area':'park').setCustomValidity('');calc()};calc()
 form.onsubmit=e=>{
 e.preventDefault()
 if(i===3||i===5){
 const area=i===3?read(by('area')):by('area').value,park=i===5?read(by('park')):by('park').value
 if(area!==null&&park!==null&&park>area){const field=el(i===3?'area':'park');field.setCustomValidity('La superficie en ABRAE no puede superar el total nacional.');field.reportValidity();return}
 }
 own(i).forEach(f=>{f.value=read(f);f.forecast=Number(el('p'+f.id).value)})
 if(i===7)watched=selected()
 actions[i]=choices[el('action').value]
 status[i]=own(i).some(f=>f.value===null)?'Parcial':'Reportado'
 role.value=0;page(0);sheet.insertAdjacentHTML('afterbegin','<div class="notice" role="status">'+a[0]+' · '+status[i]+' · Simulación guardada</div>')
 }
}
function openRole(i){role.value=i+1;role.onchange()}
role.onchange=()=>{if(+role.value===0)return page(0);nav.hidden=true;sheet.className='';form(+role.value-1);window.scrollTo(0,0)}
function page(n,open=0){
 nav.hidden=false
 nav.innerHTML=['Panorama','Instituciones','Métricas','Boletín'].map((t,i)=>'<button onclick="page('+i+')" aria-pressed="'+(n===i)+'">'+t+'</button>').join('')
 sheet.className=n===3?'report':''
 sheet.innerHTML=[overview,()=>hero('Instituciones','Consulta las nueve cargas propuestas.')+directory(),()=>metrics(open),bulletin][n]()
 window.scrollTo(0,0)
}
page(location.hash==='#metricas'?2:location.hash==='#instituciones'?1:0)
