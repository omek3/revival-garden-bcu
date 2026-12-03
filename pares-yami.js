function compararPares(v){
 const lim=x=>Math.min(1,Math.max(0,x));
 return [['siete','Resolute Judge',10,5,0,0],['defpen','Chilling Breath',0,0,.05,.1],['pen',"Nature's Wonders",0,0,.10,0]].map(([etapa,set,rate,cd,extra,ignora])=>{
 const crit=lim((v.cr+rate-.85*v.res)/100),dmg=(v.cd+cd)/100,pen=v.pen*(1+extra),acc=v.acc*(1+extra),def=v.def*(1-ignora);
 const guard=lim(.2+(v.dr-acc)/(v.dr+acc||1)),normal=10000/(10000+def)*(1-.5*lim(v.end/(pen+10)));
 return {etapa,set,crit,dmg,pen,acc,def,guard,normal,media:normal*(1+crit*dmg)*(1-.3*guard)};
 }).sort((a,b)=>b.media-a.media);
}
function perfilPar(id,mode){
 const rojo=id==='100501';
 const [def,end,dr,res]=({Arena:[15000,125,300,35],Jefe:[20000,150,280,15],Oleadas:[3500,50,170,0],Blindado:[30000,210,360,50],'Básicos':[20000,150,280,15],'Crítico asistido':[15000,125,300,35]})[mode];
 return {def,end,dr,res,pen:rojo?136:110,acc:rojo?241:215,cr:(rojo?22.03:15)+20+4*5.625+3*3.66+(mode==='Crítico asistido'?40:0),cd:(rojo?57.5+20:60)+15+4*3.75+3*2.435};
}
const esYamiEstudiado=id=>id==='100501'||id==='100502';
const numPar=(x,d=2)=>x.toLocaleString('es-ES',{maximumFractionDigits:d,useGrouping:'always'});
function umbralPar(v){
    // Con el resto fijo, Chilling / Resolute = k × (10000 + DEF) / (10000 + 0,9 DEF).
    const base=Object.fromEntries(compararPares({...v,def:0}).map(x=>[x.etapa,x.media]));
    const k=base.defpen/base.siete;
    if(k>=1)return 'Chilling iguala o supera a Resolute incluso con DEF cero.';
    if(k<=.9)return 'Resolute supera a Chilling incluso si aumenta la DEF.';
    const corte=10000*(1-k)/(k-.9);
    return 'Por debajo de unas <b>'+numPar(corte,0)+' de DEF</b> gana Resolute. Por encima gana Chilling.';
}
function resultadoPar(id,mode,v){
    const lista=compararPares(v),ganador=lista[0],margen=100*(ganador.media/lista[1].media-1);
    const arena=['Arena','Blindado','Crítico asistido'].includes(mode);
    const link=k=>esc(withQuery({vista:'build',etapa:k,enfoque:arena?'pvp':'pve',modo:arena?'arena-ataque':mode==='Oleadas'?'historia':'jefe-diario'}));
    const filas=lista.map((x,i)=>'<tr><th scope="row">'+nombreSet(x.set,'LR')+'</th><td>'+numPar(100*x.crit,1)+' %</td><td>'+numPar(100*x.media/ganador.media)+'</td><td><a href="'+link(x.etapa)+'" aria-label="Equipar '+esc(x.set)+'">Equipar →</a></td></tr>').join('');
    return '<h3>'+rotuloSet(ganador.set)+' · '+(margen<.005?'empate':numPar(margen)+' % por delante de '+esc(lista[1].set))+'</h3>'+
        '<p>'+(margen<2?'La diferencia es pequeña. Conserva el par con mejores substats si ya lo tienes mejorado.':'Con piezas de calidad similar, elegiría este par para daño directo.')+'</p>'+
        '<p><b>Chilling frente a Resolute.</b> '+umbralPar(v)+' La DEF de este cálculo es '+numPar(v.def)+' después de los perjuicios aliados. El cruce cambia con las demás estadísticas.</p>'+
        '<div class="study-scroll" tabindex="0" role="region" aria-label="Comparación del tercer par"><table><thead><tr><th scope="col">Tercer par</th><th scope="col">Crítico efectivo</th><th scope="col">Daño medio¹</th><th scope="col">Tablero</th></tr></thead><tbody>'+filas+'</tbody></table></div>'+
        '<small>¹ El mejor resultado vale 100. Se mantiene el mismo ataque y solo cambia el bono de dos piezas.</small>';
}
function panelParYami(id,mode){
    const v=perfilPar(id,mode),rojo=id==='100501';
    const campos=(etiqueta,lista)=>'<fieldset><legend>'+etiqueta+'</legend>'+Object.entries(lista).map(([k,n])=>'<label>'+n+'<input type="number" min="0" step="any" required data-stat-par="'+k+'" value="'+Number(v[k].toFixed(4))+'"></label>').join('')+'</fieldset>';
    const apertura=mode==='Arena'?(rojo?'Si necesitas aguantar la apertura, conserva el tablero de equilibrio.':'Si necesitas actuar primero para silenciar, conserva el tablero de apertura.'):'';
    return '<section class="duelo-par" data-yami="'+id+'" data-escenario="'+esc(mode)+'"><p><b>Para daño directo, usa siete piezas.</b> Mantén <span class="par-fijo">2 × '+nombreSet('Ominous Gear','LR')+'</span> y <span class="par-fijo">2 × '+nombreSet("Magic Beast\'s Nightmare",'LR')+'</span> con una pieza libre de ATK. '+apertura+'</p>'+
        '<small>Referencia sin los beneficios temporales de las habilidades. Puedes introducirlos en «Ajustar mis estadísticas».</small>'+
        '<div data-resultado-par aria-live="polite">'+resultadoPar(id,mode,v)+'</div>'+
        '<details><summary>Ajustar mis estadísticas y las del rival</summary><p>Introduce los valores de combate sin el bono del tercer par. Cuenta los beneficios activos en el golpe que quieres comparar. Al cambiar de escenario se recuperan los valores de referencia.</p>'+
        '<form class="ajuste-par">'+campos('Yami antes del tercer par',{cr:'CRIT Rate (%)',cd:'CRIT DMG (%)',pen:'PEN',acc:'ACC'})+campos('Rival',{def:'DEF restante',end:'Endurance',res:'CRIT RES (%)',dr:'DMG RES'})+'<button type="reset">Restablecer valores</button></form></details>'+
        '<p>'+(rojo?'El capitán ya incluye los 20 puntos de CRIT DMG de su pasiva LR. Su especial aumenta CRIT Rate durante dos turnos. Suma ese beneficio y el de su carta solo mientras estén activos. Si ya garantizas críticos, Resolute pierde el valor de sus 10 puntos de probabilidad.':'Academy aumenta PEN en la Skill 2 y CRIT Rate en la Skill 1. Ajusta el valor del golpe que uses. Si tu equipo reduce mucho la DEF, vuelve a comparar antes de cambiar a Chilling.')+'</p>'+
        '<details><summary>Qué se ha medido</summary><p>LR 125, cuatro altas y tres cuadrados con líneas medias. Se excluyen carta y beneficios temporales salvo los 40 puntos del escenario asistido. Se estima el daño medio incluyendo críticos y resistencia. La comparación supone el mismo ataque, sin otras fuentes de DEF PEN. No mide Sangrado, velocidad ni la probabilidad de ganar Arena.</p>'+
        '<p>Resolute suma 10 puntos de CRIT Rate y 5 de CRIT DMG. Chilling suma un 5 % de PEN y ACC y se modela reduciendo la DEF del objetivo un 10 %. Nature suma un 10 % de PEN y ACC. Si hay otras fuentes de penetración, el orden de aplicación sigue sin verificar.</p>'+
        '<p>Contrastamos 30 casos de referencia en '+source('https://www.hideoutgacha.com/games/black-clover-m/damage-calculator','Hideout')+' con las dos especiales a nivel 1, 40.000 ATK y 5.000 MATK. Al combinar el golpe normal y las probabilidades mostradas, la diferencia con el modelo fue inferior al 0,04 %. Los cambios manuales se calculan aquí. El estudio general inferior permite cambiar varios sets y usa una referencia sin pasivas.</p></details></section>';
}
function actualizarPar(form){
    const box=form.closest('.duelo-par'),dest=box.querySelector('[data-resultado-par]');
    if(!form.checkValidity()){dest.textContent='Completa los ocho valores con números iguales o mayores que cero.';return}
    const v=Object.fromEntries(Array.from(form.querySelectorAll('input'),el=>[el.dataset.statPar,el.valueAsNumber]));
    dest.innerHTML=resultadoPar(box.dataset.yami,box.dataset.escenario,v);
}
document.addEventListener('input',e=>{if(e.target.matches('[data-stat-par]'))actualizarPar(e.target.form)});
document.addEventListener('reset',e=>{if(e.target.matches('.ajuste-par'))setTimeout(()=>actualizarPar(e.target),0)});
document.addEventListener('submit',e=>{if(e.target.matches('.ajuste-par'))e.preventDefault()});
