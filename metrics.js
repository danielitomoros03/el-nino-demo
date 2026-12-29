function renderMetrics(){
 const fires=values.reduce((a,b)=>a+b,0)
 const groups=[
 ['Clima','Lluvias por debajo de lo normal',[
 ['Intensidad de El Niño','Moderado','Fuerte','',2],
 ['Lluvia frente a lo normal',68,52,'%',1],
 ['Temperatura máxima',36,38.4,'°C',2]]],
 ['Agua y energía','Los embalses bajaron 6 puntos porcentuales',[
 ['Cota de Guri',253,251,'msnm',1],
 ['Generación termoeléctrica',30,33,'%',-1],
 ['Embalses de agua potable',56,50,'%',1],
 ['Ahorro eléctrico · meta 10 %',8,11,'%',0]]],
 ['Ambiente, incendios y residuos','La superficie afectada aumentó un 20 %',[
 ['Focos de calor',50,65,'',1],
 ['Incendios atendidos',20,fires,'',-1],
 ['En combate al cierre',3,values[2],'',values[2]>5?2:values[2]?1:0],
 ['Superficie afectada',600,720,'ha',1],
 ['Dentro de ABRAE',90,110,'ha',-1],
 ['Sitios de disposición con quema activa',1,2,'',1]]],
 ['Ciudades y salud','El índice de calor subió 4 °C',[
 ['Índice de calor',39,43,'°C',2],
 ['Ciudades con restricción de agua',2,4,'',1],
 ['Dengue · canal endémico','Seguridad','Alarma','',1],
 ['Atenciones por calor y deshidratación',18,30,'',2]]],
 ['Respuesta y población','Dos estados más bajo vigilancia',[
 ['Estados bajo vigilancia',3,5,'',1],
 ['Avisos al 0800-AMBIENT y al 911',32,44,'',-1],
 ['Acciones institucionales',8,12,'',-1]]]]
 const badge=n=>'<span class="'+['','ok','warn','hot'][n+1]+'">'+['Informativo','Normal','Atención','Crítico'][n+1]+'</span>'
 const fmt=n=>typeof n==='number'?n.toLocaleString('es-VE'):n
 const level=g=>Math.max(...g[2].map(r=>r[4]))
 const count=groups.filter(g=>level(g)===2).length
 sheet.innerHTML='<div class="hero">'+art+'<div class="tag">Venezuela · Semana 03</div><h1>El Niño activo fuerte</h1><p>'+count+' de 5 bloques en nivel crítico. '+groups.filter(g=>level(g)===2).map(g=>g[0]).join(' · ')+'.</p></div><section><h2>Métricas semanales</h2><p>Abre cada bloque para comparar las semanas 02 y 03. Los niveles son ilustrativos.</p>'+
 groups.map(([name,hint,rows],i)=>'<details '+(!i?'open':'')+'><summary><span>'+name+'<small>'+hint+'</small></span>'+badge(level(groups[i]))+'</summary>'+rows.map(([label,a,b,u,n])=>{
 const numeric=typeof a==='number',max=Math.max(a,b,1)
 return '<div class="metric"><div class="row"><b>'+label+'</b>'+badge(n)+'</div>'+[a,b].map((v,j)=>'<div class="compare"><span>'+(j?'Actual':'Anterior')+'</span><div>'+(numeric?'<i style="width:'+100*v/max+'%"></i>':'')+'</div><strong>'+fmt(v)+' '+u+'</strong></div>').join('')+'</div>'
 }).join('')+(i===2?'<p>'+values[0]+' extinguidos · '+values[1]+' controlados · '+values[2]+' en combate</p>':'')+(i===4?'<p>Acciones actuales · 7 jornadas de prevención y 5 operativos de distribución de agua.</p>':'')+'</details>').join('')+'</section><div class="notice">Simulación con datos ficticios. Cada par de barras compara un mismo indicador en dos semanas.</div>'
}
