'use strict';
// Una ficha por archivo para que también funcione al abrir index.html sin servidor.
const estudios=new Map(),pendientesCalculo=new Set();
function panelCalculos(m,b){
    if(!m.ficha?.stats)return '<p>Sin verificar. Falta el kit de esta variante y rareza. No se han usado datos de otro mago.</p>';
    const q=splitRoute().q,pvp=q.get('enfoque')?q.get('enfoque')==='pvp':q.get('modo')?.startsWith('arena-');
    if(m.id==='123601'){
        const f=b.finales[pvp?'Arena':'PvE'];
        return '<section class="study"><h2>Lotus · '+(pvp?'Arena':'PvE')+'</h2><p>El conjunto de perjuicios aporta 3, 6 y 9 SP en una, dos y tres activaciones, antes de gastos y del límite de SP. La frecuencia real de la especial depende de tu rotación.</p>'+
            Object.entries(f.planes).map(([etapa,plan])=>{
                const total={};
                for(const pieza of plan.piezas){
                    const lr=CLAN.equipo.piezas[pieza.objeto].LR,k=pieza.principal;
                    total[k]=(total[k]||0)+lr.base[k]+lr.mejora[12];
                }
                return '<h3><a href="'+esc(withQuery({vista:'build',etapa}))+'">'+(etapa===f.recomendada?'Perjuicios · Recomendada':'Resistencia · Alternativa')+' →</a></h3><p>'+textoConSets(plan.motivo)+'</p><p>LR +12 · '+Object.entries(total).map(([k,n])=>k+' +'+n.toLocaleString('es-ES')).join(' · ')+'</p><ul>'+bonosActivos(plan.piezas)+'</ul>';
            }).join('')+'<p class="caption">Las cifras suman las estadísticas principales de las siete piezas. Los bonos se muestran aparte. Se excluyen substats, accesorios y trascendencia.</p></section>';
    }
    const v=b&&!['100502','123401'].includes(m.id)&&buildDeModo(b,pvp?'pvp':'pve',q.get('etapa'));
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
    if(id==='100502')return estudioAcademia(d);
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

// En todos los encuentros se conserva la referencia de ocho piezas del ensayo de jefe.
const rivalesAcademia={Oleadas:'Oleadas',Jefe:'Jefe',Arena:'Arena',Blindado:'Defensa alta'};
const camposAcademia={0:'ATK',1:'MATK',4:'ACC',6:'CRIT Rate (%)',7:'CRIT DMG (%)',10:'PEN',14:'DEF efectiva',17:'DMG RES',20:'CRIT RES (%)',23:'Endurance'};
const golpesAcademia=[['Habilidad 1','Double Strike',1],['Habilidad 2','Horizontal Slash',1.4],['Especial',"Teacher’s Dignity",1.6],['Combinado','Combined Attack',.7]];
function resultadoAcademia(v){
    const limitar=x=>Math.min(1,Math.max(0,x));
    const crit=limitar((v[6]-.85*v[20])/100),bloqueo=limitar(.2+(v[17]-v[4])/Math.max(1,v[17]+v[4]));
    const normal=(v[0]+v[1])*10000/(10000+v[14])*(1-.5*limitar(v[23]/(v[10]+10)));
    return {crit,bloqueo,normal,media:normal*(1+crit*v[7]/100)*(1-.3*bloqueo)};
}
function tablaAcademia(v){
    const r=resultadoAcademia(v),n=x=>numPar(Math.round(x),0);
    return '<p>Probabilidad de crítico <b>'+numPar(r.crit*100)+' %</b> · Probabilidad de bloqueo <b>'+numPar(r.bloqueo*100)+' %</b></p>'+
        '<table><caption>Daño por objetivo · habilidades de nivel 1</caption><thead><tr><th>Habilidad</th><th>Normal</th><th>Media estimada</th></tr></thead><tbody>'+
        golpesAcademia.map(([tipo,nombre,k])=>'<tr><th scope="row">'+tipo+'<small>'+nombre+'</small></th><td>'+n(r.normal*k)+'</td><td><strong>'+n(r.media*k)+'</strong></td></tr>').join('')+
        '</tbody></table><p class="caption">El golpe normal excluye críticos y bloqueos. La media pondera ambos. El combinado solo cuenta la aportación de Yami.</p>';
}
function estudioAcademia(d){
    const q=splitRoute().q,solicitado=q.get('prueba');
    const modo=Object.hasOwn(rivalesAcademia,solicitado)?solicitado:q.get('modo')?.startsWith('arena-')?'Arena':q.get('modo')?.includes('jefe')?'Jefe':'Oleadas';
    const b=buildDeModo(builds.find(x=>x.id==='100502'),'pve','ocho');
    const ref=d.modos.Jefe.golpes[8],v={...ref.inputs};
    for(const i of [14,17,20,23])v[i]=d.modos[modo].golpes[8].inputs[i];
    const campos=ids=>ids.map(i=>'<label>'+camposAcademia[i]+'<input type="number" min="0" step="any" required data-valor="'+i+'" value="'+v[i]+'"></label>').join('');
    const sets=[...new Set(b.piezas.filter(p=>!p.libre).map(p=>p.set))].map(s=>'2 × '+nombreSet(s,'LR')).join(' · ');
    return '<section class="estudio-academia"><h2>Build universal · 8 piezas</h2><p>LR +12 · '+sets+' · 4 piezas libres con ATK</p>'+
        '<p>Las ocho piezas aportan <b>22.978 ATK</b> en estadísticas principales. Prioridad de substats · '+esc(b.substats)+'</p>'+
        '<h3>Rival de referencia</h3><div class="rivales-academia">'+Object.entries(rivalesAcademia).map(([k,n])=>'<button type="button" data-rival="'+k+'" aria-pressed="'+(modo===k)+'">'+n+'</button>').join('')+'</div>'+
        '<div class="campos-academia">'+campos([14,23,17,20])+'</div>'+
        '<details><summary>Ajustar las estadísticas de Yami</summary><p>Introduce los valores finales del golpe que quieres probar. Si ya incluyen un bono, cuéntalo una sola vez.</p><div class="campos-academia">'+campos([0,1,4,10,6,7])+'</div>'+
        '<p>Para probar los talentos recomendados, incorpora +2.500 a ATK y MATK y +20 PEN si faltan en tu ficha. Piercing Strike suma 5 puntos de CRIT Rate por acumulación, hasta 25. Conviction 3/3 aporta 20 puntos de CRIT DMG al usar una habilidad.</p><button type="button" data-restaurar-yami>Restablecer a Yami de referencia</button></details>'+
        '<p class="caption">El ejemplo parte de substats simuladas, sin talentos, carta, accesorios ni beneficios temporales. Introduce tus valores para estimar tu daño.</p><div class="resultado-academia" aria-live="polite">'+tablaAcademia(v)+'</div>'+
        '<p>La habilidad 2 aumenta PEN antes del golpe. Para medirla, introduce su PEN activa y lee esa fila. Haz lo mismo con los beneficios de la básica. La tabla aplica las mismas estadísticas a todas las filas.</p>'+
        '<details><summary>Datos de partida y límites del cálculo</summary><p>Yami LR 125, rango 4. Dos piezas de 3.896 ATK y seis de 2.531 ATK. El ejemplo incluye bonos de equipo y substats simuladas, sin carta, accesorios, talentos ni mejoras temporales. Cambiar de rival conserva tus estadísticas.</p>'+
        '<p>Referencia inicial · ATK '+numPar(ref.inputs[0])+', MATK '+numPar(ref.inputs[1])+', ACC '+ref.inputs[4]+', PEN '+ref.inputs[10]+', CRIT Rate '+numPar(ref.inputs[6])+' % y CRIT DMG '+numPar(ref.inputs[7])+' %.</p>'+
        '<p>Los coeficientes totales sobre ATK + MATK son 100 %, 140 %, 160 % y 70 %, respectivamente. La estimación aplica DEF, PEN frente a Endurance, crítico frente a CRIT RES y bloqueo frente a ACC. El modelo supone que un bloqueo reduce el daño un 30 %. Son rivales ilustrativos y golpes aislados, sin afinidad, rotaciones ni efectos de control.</p>'+
        '<p>Como comprobación, con el jefe y los valores iniciales, Hideout dio '+ref.hits.map(h=>numPar(Number(h[1]),0)).join(' / ')+' de daño normal en el orden de la tabla. Puede haber diferencias de redondeo.</p>'+
        source(d.url,'Habilidades de Yami')+' · '+source('https://www.hideoutgacha.com/games/black-clover-m/damage-calculator','Calculadora de Hideout')+'</details>'+
        '<p><a href="'+esc(withQuery({vista:'build',prueba:null,etapa:null}))+'">Volver al equipamiento</a></p></section>';
}
function actualizarAcademia(box){
    const inputs=[...box.querySelectorAll('[data-valor]')];
    box.querySelector('.resultado-academia').innerHTML=inputs.every(i=>i.validity.valid)?tablaAcademia(Object.fromEntries(inputs.map(i=>[i.dataset.valor,i.valueAsNumber]))):'<p>Completa las estadísticas con valores iguales o superiores a cero.</p>';
}
document.addEventListener('input',e=>{
    const box=e.target.closest('.estudio-academia');
    if(!box||!e.target.matches('[data-valor]'))return;
    if(+e.target.dataset.valor>=14)box.querySelectorAll('[data-rival]').forEach(b=>b.setAttribute('aria-pressed','false'));
    actualizarAcademia(box);
});
document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-rival],[data-restaurar-yami]'),box=btn?.closest('.estudio-academia');
    if(!box)return;
    const modo=btn.dataset.rival;
    if(modo)box.querySelectorAll('[data-rival]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    const valores=estudios.get('100502').modos[modo||'Jefe'].golpes[8].inputs;
    for(const i of box.querySelectorAll('[data-valor]'))if((+i.dataset.valor>=14)===Boolean(modo))i.value=valores[i.dataset.valor];
    actualizarAcademia(box);
});
