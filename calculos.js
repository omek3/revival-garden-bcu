'use strict';
// Una ficha por archivo para que también funcione al abrir index.html sin servidor.
const estudios=new Map(),pendientesCalculo=new Set();
function panelCalculos(m,b){
    if(!m.ficha?.stats)return '<p>Sin verificar. Falta el kit de esta variante y rareza. No se han usado datos de otro mago.</p>';
    const q=splitRoute().q,pvp=q.get('enfoque')?q.get('enfoque')==='pvp':q.get('modo')?.startsWith('arena-');
    const v=b&&buildDeModo(b,pvp?'pvp':'pve',q.get('etapa'));
    return '<div class="study" data-estudio="'+esc(m.id)+'"><p role="status">Cargando cálculos…</p></div>'+
        (v?'<details class="study-original"><summary>Comparar los tableros de la pestaña Equipamiento</summary>'+compararFinales(v)+'</details>':'');
}
function registrarCalculo(id,datos){
    estudios.set(id,datos);pendientesCalculo.delete(id);cargarCalculos();
}
function cargarCalculos(){
    const box=document.querySelector('#vista-calculos:not([hidden]) [data-estudio]');
    if(!box)return;
    const id=box.dataset.estudio;
    if(estudios.has(id)){
        if(!box.dataset.listo){box.innerHTML=mostrarEstudio(id,estudios.get(id));box.dataset.listo='1'}
        return;
    }
    if(pendientesCalculo.has(id))return;
    pendientesCalculo.add(id);
    const s=document.createElement('script');s.src='calculos/'+encodeURIComponent(id)+'.js';
    s.onerror=()=>{pendientesCalculo.delete(id);const actual=document.querySelector('[data-estudio="'+id+'"]');if(actual)actual.innerHTML='<p>No se pudo cargar el estudio. Recarga la página para volver a intentarlo.</p>'};
    document.head.append(s);
}
function mostrarEstudio(id,d){
    const q=splitRoute().q,pvp=q.get('enfoque')?q.get('enfoque')==='pvp':q.get('modo')?.startsWith('arena-');
    const mode=Object.hasOwn(d.modos,q.get('prueba'))?q.get('prueba'):pvp?'Arena':'Jefe';
    const t=d.modos[mode],a=t.a,u=t.Umbrales[0],num=x=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:2,useGrouping:'always'}),sets=textoConSets;
    const fold=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>';
    const table=(title,heads,rows)=>'<div class="study-scroll" tabindex="0" role="region" aria-label="'+esc(title)+'"><table><caption>'+esc(title)+'</caption><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    const labels={Arena:'Arena',Jefe:'Jefe simulado · 20.000 DEF',Oleadas:'Oleadas',Blindado:'DEF alta','Básicos':'Solo Skill 1','Crítico asistido':'Arena con +40 de crítico'};
    const nav=Object.keys(d.modos).map(k=>'<a '+(mode===k?'aria-current="true" ':'')+'href="'+esc(withQuery({vista:'calculos',prueba:k}))+'">'+labels[k]+'</a>').join('');
    const desc={Arena:'Especial contra un objetivo. Si falta golpe, se usa la básica.',Jefe:'Una ejecución de cada habilidad directa contra un objetivo.',Oleadas:'Skill 2 por objetivo o especial si falta golpe. No mide el tiempo de limpieza.',Blindado:'Especial frente a DEF y resistencias altas.',Básicos:'Golpe normalizado al 100 % para comparar los bonos de la básica.','Crítico asistido':'Mismo rival de Arena, con 40 puntos adicionales de CRIT Rate.'};
    const enemy=t.golpes['7'].inputs,def={Arena:15000,Jefe:20000,Oleadas:3500,Blindado:30000,Básicos:20000,'Crítico asistido':15000}[mode];
    const combination=s=>s.replace(/^\d · /,'').split(' + ').map(v=>'<div>'+sets(v.replace(/^(\d) /,'$1 × '))+'</div>').join('');
    const card=(k,name)=>'<article><h3>'+k+' piezas</h3><strong>'+num(a['valor'+k])+'</strong><div>'+combination(a[name])+'</div></article>';
    const delta=Number(a.cambio8pct);
    const verdict=Math.abs(delta)<1?'Empate práctico. Conserva las mejores substats y comprueba el orden de turnos.':(delta>0?'Ocho gana un '+num(delta)+' %.':'Ocho pierde un '+num(-delta)+' % frente a siete.');
    const threshold=u?'<p>'+(u.calidad8sobre100==='No alcanza'?'Incluso con las mejores líneas del ensayo, el tablero de ocho queda por debajo del de siete con líneas medias.':'Para igualar siete de calidad media con '+sets(u.ocho)+', busca estas medias por pieza en el ensayo: '+esc(u.lineasMediasPorPieza)+'.')+' El umbral se refiere a la métrica elegida. Ocho pierde los bonos de cuatro piezas.</p>':'';
    const fields={0:'ATK',1:'MATK',2:'DEF',3:'HP',4:'ACC',6:'CRIT Rate',7:'CRIT DMG',10:'PEN',14:'DEF rival ajustada',17:'DMG RES rival',20:'CRIT RES rival',23:'Endurance rival'};
    const results=Object.entries(t.golpes).map(([k,g])=>'<h4>'+(k==='funcion'?'Opción por función':k+' piezas')+' · '+sets(g.board.replace(/^\d · /,''))+'</h4>'+
        table('Golpes de nivel 1',['Habilidad','Hideout','Modelo','Crítico','Activa DMG RES'],g.hits.map(([skill,total,cr,dr,coef,modelo])=>[esc(skill)+'<small>'+esc(coef.replace(' hits, ',' impactos, ').replace(' hits × ',' impactos × ').replace('1 hit × ','1 impacto × ').replace(' in all',' en total'))+'</small>',num(total),num(modelo),cr+' %',dr+' %']))+
        '<p class="caption">'+Object.entries(g.inputs).map(([i,v])=>fields[i]+' '+num(v)).join(' · ')+'</p>').join('');
    const detail=t.Tableros.map(v=>'<h4>'+esc(v.prueba)+' · '+sets(v.tablero)+'</h4><p>'+esc(v.referencia)+' · Resultado '+num(v.resultado)+'</p><p>'+esc(v.posiciones)+'</p>').join('');
    const url='https://www.hideoutgacha.com/games/black-clover-m/';
    const method='<p>Estudio del 4 de diciembre de 2026. LR 125, rango 4, equipo LR +12 sin trascender, sin cartas, accesorios ni talentos. Se comparan tableros completos de familias elegidas por función. No se han probado todas las combinaciones posibles ni combates completos del servidor.</p>'+
    '<p>Siete combina cuatro altas y tres cuadrados. Ocho usa dos altas y seis cuadrados. Sin repetir objetos, ocho pierde los bonos de cuatro. Una alta ofensiva aporta 3.896 y un cuadrado 2.531. Con todo ofensivo, siete suma 23.177 y ocho 22.978.</p>'+
    '<p>Las líneas medias usan 2 % de ataque y 1,5 % de HP o DEF cuando corresponden. CRIT Rate y CRIT DMG tienen límites distintos. En altas usamos 5,625 y 3,75 puntos. En cuadrados, 3,66 y 2,435. Los porcentajes se suman sobre base más principales. Sensibilidad prueba también otra base.</p>'+
    '<h4>Fórmula aproximada a partir de Hideout</h4><p>Daño medio ≈ golpe bruto × factor DEF × factor PEN × (1 + probabilidad crítica × daño crítico adicional) × (1 − 0,30 × probabilidad de resistencia). Se usan probabilidades entre 0 y 1.</p>'+
    '<ul><li>DEF = 10.000 / (10.000 + DEF efectiva). Para DEF PEN se reduce la DEF del objetivo antes de introducirla.</li><li>PEN = 1 − 0,5 × mín(1, Endurance / (PEN + 10)).</li><li>Crítico efectivo en puntos ≈ CRIT Rate − 0,85 × CRIT RES.</li><li>Probabilidad de resistencia ≈ 0,20 + (DMG RES − ACC) / (DMG RES + ACC). Las probabilidades se limitan entre cero y uno.</li></ul>'+
    '<p>En las 945 filas de daño normal publicadas, la diferencia máxima frente a Hideout es del 0,34 %. Se usaron los coeficientes visibles de cada golpe. Hay entradas compartidas entre escenarios. Esta comprobación no valida los ciclos, la supervivencia ni la elección de sets. Es una aproximación a la herramienta comunitaria. El orden de DEF PEN, la acumulación de bonos y algunas interacciones del servidor siguen sin verificar.</p>'+
    '<p>Curación y barrera se calculan con el coeficiente de la habilidad a nivel 1 por receptor. El aguante estima qué daño previo a DEF agota los HP. Quedan fuera la IA, parte de las pasivas, efectos por turno, inmunidades y la secuencia real de SP. En Gauche se usan coeficientes de referencia para el modelo. Consulta los golpes de Hideout por separado.</p>'+
    [source(d.url+'#build','Ficha del mago'),source(url+'damage-calculator','Calculadora'),source(url+'build-planner','Planificador'),source(url+'gear-guide','Equipamiento'),source(url+'beginner-guide','Estadísticas')].join(' · ');
    const general=
    '<p>'+esc(d.nota)+'</p><p><b>Opción del ensayo</b> · '+esc(a.eleccion[0])+' piezas · '+sets(a.eleccion.slice(4))+'</p>'+
    (id==='103202'?'<p><a href="'+esc(withQuery({vista:'build',etapa:'rescate'}))+'">Ver el tablero de rescate y dónde farmearlo →</a></p>':'')+'<h3>Comparación de '+esc(a.criterio)+'</h3><p class="caption">Estimación con líneas medias · LR 125 · '+(t.Ciclos.length?desc[mode]:'Se maximiza la cifra indicada sin exigir apertura ni rescate.')+' Los sets del ensayo pueden diferir de tu selección en Equipamiento.</p>'+
    '<div class="study-pair">'+card(7,'siete')+card(8,'ocho')+'</div><p><b>'+verdict+'</b></p>'+threshold+
    (d.mimosa.length?fold('Mimosa · rescate o curación','<p>Con cuatro Flourishing Green, si cae un aliado y Mimosa sigue viva, gana movilidad y 4 SP. Con 4–7 SP previos alcanza los 8 de la especial. Necesita poder actuar. Si nadie cae, prioriza la cura o la supervivencia.</p>'+table('Skill 2 por aliado',['Plan','Cura nivel 1','Cura nivel 5','Aguante'],d.mimosa.map(v=>[esc(v.plan)+'<small>'+esc(v.tablero)+'</small>',num(v.cura1),num(v.cura5),num(v.aguante)]))):'')+
    fold('Objetivos, substats y posición de las piezas','<p>Referencias del modelo, no mínimos. #1 es la alta ofensiva, #2 el cuadrado, #3 DEF y #4 HP. Las piezas sin pareja son intercambiables. Los porcentajes entre paréntesis estiman la ganancia de una línea media adicional.</p><p>'+esc(a.substats)+'</p>'+detail)+
    fold('Golpes calculados en Hideout','<p>Lecturas de la calculadora con objetivo de tipo mago, sin ventaja ni beneficios manuales. Hideout y Modelo muestran el daño normal acumulado con los mismos atributos y coeficientes. Las diferencias pequeñas pueden deberse al redondeo. Las columnas de porcentaje indican probabilidades. Se introdujeron las estadísticas del ensayo y la DEF ajustada. Los bonos situacionales de daño y las pasivas no se trasladan automáticamente. Solo figuran las habilidades que ofrece Hideout.</p><p>DEF inicial '+num(def)+' · Endurance '+enemy[23]+' · DMG RES '+enemy[17]+' · CRIT RES '+enemy[20]+' %.</p>'+results+source(url+'damage-calculator','Abrir calculadora'))+
    (t.Ciclos.length?fold('Rotaciones y coste de perder el 15 % de Ominous','<p>Estimación para '+(mode==='Arena'?'Arena':'jefe')+'. Skill 2, especial y dos básicas, suponiendo disponibilidad. La prueba de tres básicas añade la especial. Se incluyen algunos beneficios favorables del kit y se omiten daños por tiempo. Cada columna optimiza su propio tablero.</p>'+table('Daño acumulado estimado',['Escenario y mejor tablero de siete','Siete','Ocho','4 Ominous'],t.Ciclos.map(v=>[esc(v.prueba)+'<small>'+esc(v.siete)+'<br>Ocho · '+esc(v.ocho)+'<br>Ominous · '+esc(v.cuatroOminous)+'</small>',num(v.valor7),num(v.valor8),num(v.valor4)]))):'')+
    (t.Supervivencia.length?fold('Supervivencia ante tres impactos','<p>El primer golpe llega sin protección activa. Tras sobrevivir se permite una cura o barrera propia cuando corresponde. Sin críticos ni apoyo externo.</p>'+table('HP tras cada impacto',['Plan','Daño bruto','DEF ignorada','HP restantes'],t.Supervivencia.map(v=>[esc(v.objetivo)+'<small>'+esc(v.equipo)+'</small>',num(v.impactoBruto),100*v.DEFignorada+' %',esc(v.HPtrasCadaGolpe)]))):'')+
    (t.Sensibilidad.length?fold('Qué cambia con el nivel y la calidad de las piezas',table('Sensibilidad del resultado',['Cambio y opción por función','Siete','Ocho'],t.Sensibilidad.map(v=>[esc(v.prueba)+'<small>'+esc(v.eleccion)+'</small>',num(v.valor7),num(v.valor8)]))):'')+
    fold('Fórmulas, supuestos y fuentes',method);
    const yami=esYamiEstudiado(id);
    return '<h2>'+(yami?'Qué par equipar':'Cálculos de equipo')+'</h2><div class="study-modes" role="group" aria-label="Escenario del estudio">'+nav+'</div>'+
        (yami?panelParYami(id,mode)+fold('Estudio general · siete u ocho piezas, rotaciones y fórmulas',general):general);
}
