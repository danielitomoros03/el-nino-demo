// Cuatro cortes ficticios. La capa de vigilancia más reciente procede de la ficha de Protección Civil.
const weeks=['27 dic','03 ene','10 ene','17 ene']
const layers=['Índice de calor','Lluvia','Dengue','Vigilancia']
const colors=['#62c4a0','#f5bf55','#ed6954','#c8d5d7']
const labels=['Normal','Atención','Crítico','Sin dato']
const regional={
// Índice de calor, lluvia (% de lo normal), zona de dengue (0 éxito, 1 seguridad, 2 alarma, 3 epidemia)
'Falcón':[[34,36,39,43],[78,62,48,30],[1,1,1,2]],
'Zulia':[[35,37,39,42],[82,72,60,44],[1,2,2,2]],
'Lara':[[31,33,36,38],[86,80,72,55],[1,1,2,2]],
'Aragua':[[32,35,37,41],[90,84,76,67],[1,1,1,1]],
'Guárico':[[32,34,36,40],[79,67,58,41],[1,1,2,2]],
'Amazonas':[[29,30,31,31],[103,102,97,94],[1,1,1,1]],
'Anzoátegui':[[33,34,36,39],[76,75,64,51],[1,1,1,2]],
'Apure':[[32,34,36,38],[81,77,72,57],[0,0,1,1]],
'Barinas':[[31,33,34,36],[87,84,77,69],[1,1,1,2]],
'Bolívar':[[30,31,32,33],[97,92,90,81],[1,1,1,1]],
'Carabobo':[[31,33,35,38],[88,80,73,68],[1,1,1,2]],
'Cojedes':[[33,34,35,37],[85,76,68,52],[1,1,1,1]],
'Delta Amacuro':[[30,30,31,31],[98,91,86,85],[0,0,1,1]],
'Distrito Capital':[[28,29,30,31],[86,80,74,62],[1,1,1,1]],
'La Guaira':[[33,35,36,40],[83,80,62,45],[1,1,1,2]],
'Mérida':[[26,27,28,29],[99,98,95,91],[0,0,0,0]],
'Miranda':[[30,31,32,35],[90,85,81,72],[1,1,1,1]],
'Monagas':[[32,33,35,37],[87,82,78,70],[1,1,1,1]],
'Nueva Esparta':[[33,34,36,38],[72,67,57,48],[1,1,1,1]],
'Portuguesa':[[31,32,34,36],[84,80,78,67],[1,1,2,2]],
'Sucre':[[31,32,33,35],[92,91,85,78],[1,1,1,2]],
'Táchira':[[26,26,28,29],[99,94,87,83],[1,1,1,1]],
'Trujillo':[[27,28,29,31],[94,90,87,83],[0,1,1,1]],
'Yaracuy':[[31,32,34,35],[88,81,77,71],[1,1,1,1]]
}
const rules=['Normal < 32 °C · Atención desde 32 °C · Crítico desde 41 °C','Normal desde 80 % · Atención de 50 a menos de 80 % · Crítico por debajo de 50 %','Éxito o seguridad · Alarma · Epidemia','Selección de Protección Civil, independiente de los niveles de las otras capas.']
const cuts=[['Falcón'],['Falcón','Zulia'],['Falcón','Zulia','Lara']]
const mapNames=Object.keys(boundaries).sort((a,b)=>a.localeCompare(b,'es'))
let layer=0,week=3,region='Falcón',timer=null
function series(name,l){
 if(l===3)return [...cuts,by('watch').value===null?null:watched].map(list=>list===null?null:Number(list.includes(name)))
 return regional[name]?.[l]??[null,null,null,null]
}
function scale(l,v){return v===null?3:l===3?v:by(['heat','rain','dengue'][l]).test(v)}
function display(l,v){
 return v===null?'Sin dato':l===3?(v?'En vigilancia':'Sin vigilancia'):l===2?by('dengue').options[v]:v+(l?' %':' °C')
}
function key(l){
 return '<div class="mapkey">'+(l===3?['Sin vigilancia','En vigilancia',null,'Sin dato']:labels).map((txt,i)=>txt?'<span><i style="background:'+colors[i]+'"></i>'+txt+'</span>':'').join('')+'</div>'
}
function mapSvg(l,t,active='',buttons=false){
 const paths=mapNames.map((name,i)=>{
 const [d]=boundaries[name],v=series(name,l)[t],n=scale(l,v)
 const desc=name+' · '+display(l,v)+(l<3&&n!==3?' · '+labels[n]:'')
 return '<path d="'+d+'" data-index="'+i+'" '+(buttons?'role="button" tabindex="0" aria-label="'+desc+'" aria-pressed="'+(active===name)+'"':'')+' fill="'+colors[n]+'" fill-rule="evenodd"><title>'+desc+'</title></path>'
 }).join('')
 return '<svg class="vene" viewBox="24 210 1004 795" '+(buttons?'role="group"':'role="img"')+' aria-label="Venezuela · '+layers[l]+' · '+weeks[t]+'">'+paths+'<text x="477" y="270" class="sea">MAR CARIBE</text><text x="912" y="627">Guayana</text><text x="912" y="655">Esequiba</text><g class="pin"></g></svg>'
}
function atlasPanel(){
 return '<section id="atlas"><div class="mapheading"><h2>¿Dónde cambió la situación?</h2><small class="demoFlag">Simulación territorial</small></div><div class="layers">'+layers.map((s,i)=>'<button onclick="switchLayer('+i+')">'+s+'</button>').join('')+'</div>'+
 '<div class="mapbody"><div class="terrain"><div id="geo">'+mapSvg(layer,week,region,true)+'</div><div id="legend"></div></div>'+
 '<div class="info"><label for="region">Explorar entidad</label><select id="region" onchange="choose(this.value)">'+mapNames.map(s=>'<option>'+s+'</option>').join('')+'</select><div id="reading" aria-live="polite"></div></div></div>'+
 '<div class="timebar"><button id="play" onclick="togglePlay()">▶ Reproducir</button><div>'+weeks.map((w,i)=>'<button onclick="cut('+i+')">'+w+'</button>').join('')+'</div></div>'+
 '<div id="priority"></div><p id="criteria" class="sub"></p><p class="sub">Cortes ficticios de diciembre de 2026 a enero de 2027. La ficha de Protección Civil actualiza la vigilancia del 17 de enero. Las demás series territoriales son ejemplos independientes.</p></section>'
}
function chart(l,arr,t){
 if(arr[t]===null)return '<p>Sin registro territorial para este corte.</p>'
 const lo=Math.min(...arr),hi=Math.max(...arr),y=v=>hi===lo?46:72-48*(v-lo)/(hi-lo)
 return '<svg class="curve" viewBox="0 0 280 112" role="img" aria-label="'+arr.map((v,i)=>weeks[i]+' '+display(l,v)).join(', ')+'"><path d="M22 84H258" stroke="#aecbc3"/><polyline points="'+arr.map((v,i)=>(22+i*78)+','+y(v)).join(' ')+'" fill="none" stroke="#107263" stroke-width="3"/>'+arr.map((v,i)=>'<circle cx="'+(22+i*78)+'" cy="'+y(v)+'" r="'+(i===t?6:4)+'" fill="'+colors[scale(l,v)]+'" stroke="#104e48"/><text x="'+(22+i*78)+'" y="'+(y(v)-11)+'">'+v+'</text><text x="'+(22+i*78)+'" y="104">'+weeks[i]+'</text>').join('')+'</svg>'
}
function delta(l,arr,t){
 if(t===0||arr[t]===null||arr[t-1]===null)return 'Sin comparación anterior'
 const d=arr[t]-arr[t-1]
 if(d===0)return 'Sin cambio semanal'
 if(l>1)return 'Antes · '+display(l,arr[t-1])
 return (d>0?'↑ ':'↓ ')+d+(l?' puntos porcentuales':' °C')+' en una semana'
}
function positionPlayer(){
 const box=document.querySelector('.mapbody')
 if(!box)return
 const player=document.querySelector('.timebar')
 if(innerWidth<=700)box.querySelector('.terrain').after(player)
 else box.after(player)
}
window.addEventListener('resize',positionPlayer)
function drawAtlas(){
 if(!document.querySelector('.mapbody .timebar')&&innerWidth<=700)positionPlayer()
 const $=id=>document.getElementById(id)
 const arr=series(region,layer),v=arr[week],n=scale(layer,v)
 $('region').value=region
 document.querySelectorAll('.layers button').forEach((b,i)=>b.setAttribute('aria-pressed',layer===i))
 document.querySelectorAll('.timebar div button').forEach((b,i)=>b.setAttribute('aria-pressed',week===i))
 const map=$('geo')
 map.querySelectorAll('path').forEach(p=>{
 const name=mapNames[p.dataset.index],x=series(name,layer)[week],n=scale(layer,x)
 const desc=name+' · '+display(layer,x)+(layer<3&&n!==3?' · '+labels[n]:'')
 p.setAttribute('fill',colors[n]);p.setAttribute('aria-pressed',name===region);p.setAttribute('aria-label',desc);p.firstChild.textContent=desc
 })
 map.onclick=e=>{const p=e.target.closest('path');if(p)choose(mapNames[p.dataset.index])}
 map.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();map.onclick(e)}}
 const [,x,y]=boundaries[region]
 map.querySelector('.pin').innerHTML='<circle cx="'+x+'" cy="'+y+'" r="14" fill="#103f3b" stroke="white" stroke-width="5"/>'
 $('legend').innerHTML=key(layer)
 $('reading').innerHTML='<div class="current"><small>'+layers[layer]+' · '+weeks[week]+'</small><strong>'+display(layer,v)+'</strong>'+(layer!==3&&v!==null?badge(n):'')+'</div><div class="change">'+delta(layer,arr,week)+'</div>'+
 (layer<2?chart(layer,arr,week):'<div class="history">'+arr.map((x,i)=>'<div><small>'+weeks[i]+'</small><b>'+display(layer,x)+'</b></div>').join('')+'</div>')+
 '<div class="other">'+layers.map((s,i)=>i===layer?'':'<div><span>'+s+'</span><b>'+display(i,series(region,i)[week])+'</b></div>').join('')+'</div>'
 const hot=mapNames.filter(name=>scale(layer,series(name,layer)[week])===(layer===3?1:2))
 $('priority').innerHTML='<b>'+(layer===3?'Bajo vigilancia':'Nivel crítico')+' · '+(layer===3&&by('watch').value===null&&week===3?'Sin dato':hot.length)+'</b>'+hot.map(name=>'<button onclick="choose(mapNames['+mapNames.indexOf(name)+'])">'+name+(layer<2?' · '+display(layer,series(name,layer)[week]):'')+'</button>').join('')
 $('criteria').textContent=rules[layer]
}
function stopPlay(){clearInterval(timer);timer=null;const b=document.getElementById('play');if(b)b.textContent='▶ Reproducir'}
function togglePlay(){
 if(timer)return stopPlay()
 if(week===3)week=0
 drawAtlas()
 document.getElementById('play').textContent='Ⅱ Pausar'
 timer=setInterval(()=>{week++;drawAtlas();if(week===3)stopPlay()},1700)
}
function choose(s){region=s;drawAtlas()}
function switchLayer(i){layer=i;drawAtlas()}
function cut(i){stopPlay();week=i;drawAtlas()}
function reportMap(){
 return '<div class="reportMap">'+mapSvg(3,3)+'<div><b>Vigilancia territorial</b><p>'+(by('watch').value===null?'Sin dato':watched.join(' · ')||'Sin entidades bajo vigilancia')+'</p>'+key(3)+'</div></div>'
}
function ring(v,color){
 const a=Math.min(100,Math.max(0,v))
 return '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="32" stroke="#dcebe5"/><circle class="arc" cx="40" cy="40" r="32" pathLength="100" stroke="'+color+'" stroke-dasharray="'+a+' 100" transform="rotate(-90 40 40)"/></svg>'
}
function nationalCards(){
 const energy=by('saving').value
 const done=status.filter(s=>s==='Reportado').length
 const all=total('out','control','fight')
 return '<section class="nation"><h2>Balance nacional · 17 ene</h2><div class="measures">'+
 ['rain','water','saving'].map((id,i)=>{
 const f=by(id),v=f.value,n=level(f)
 return '<div><b>'+['Lluvia vs. normal','Embalses','Ahorro eléctrico'][i]+'</b><div class="donut">'+(v===null?'':ring(i===2?energy*10:v,colors[n]))+'<strong>'+fmt(f)+'</strong></div><small>'+(i===2?'Meta 10 % · ':'Antes '+fmt(f,f.old)+' · ')+(n===-2?'Sin dato':labels[n])+'</small></div>'
 }).join('')+'<div><b>Reportes completos</b><div class="donut">'+ring(done/9*100,'#117564')+'<strong>'+done+'/9</strong></div><small>'+ (9-done)+' pendientes</small></div></div>'+
 '<div class="fireline"><b>Incendios atendidos · '+all+'</b><div class="bar">'+['out','control','fight'].map((id,i)=>'<i style="--c:'+colors[i]+';width:'+(all>0?by(id).value/all*100:0)+'%"></i>').join('')+'</div><div class="mapkey">'+['out','control','fight'].map((id,i)=>'<span><i style="background:'+colors[i]+'"></i>'+['Extinguidos','Controlados','En combate'][i]+' · '+fmt(by(id))+'</span>').join('')+'</div></div></section>'
}
