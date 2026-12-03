'use strict';

function buildDeModo(b,enfoque,etapa){
    if(!b || !['pvp','pve'].includes(enfoque))return b;
    const clave=enfoque==='pvp'?'Arena':'PvE';
    const avanzado=etapa==='superior'?b.superior[clave]:null;
    return {...b,enfoque,avanzado,piezas:avanzado?.piezas||b.piezasModo[clave],substats:b.ajustes[clave].prioridad};
}
function buildDeRuta(q){
    return buildDeModo(builds.find(x=>x.id===q.get('build')),q.get('enfoque')||(q.get('etapa')==='superior'?'pve':''),q.get('etapa'));
}
const emblemasVectoriales=new Set([
    "Magic Beast's Nightmare","Secret of the Deep Sea","The Great Merchant's Collection",
    "Academy's New Semester","Nomad Jester","Millionaire's Luxury Item"
]);
const emblemasAnteriores=new Set([
    'Scorching Sky','Ancient Hunter',"The Ice Mansion's Remains","Noble's Inheritance",
    'Resolute Judge',"Nature's Wonders"
]);
const emblemasOriginales=new Set(["Ancient Mage's Relics",'Sprouting Mystic Tree',"Traveler's Essentials",'Ominous Gear']);
function notaIconoSet(s){
    if(emblemasAnteriores.has(s))return 'Emblema de Black Clover M pendiente de confirmar en Undead.';
    if(!emblemasVectoriales.has(s) && !emblemasOriginales.has(s))return 'Se muestra una pieza del set hasta confirmar su emblema en Undead.';
    return '';
}
function iconoSet(s){
    if(!Object.hasOwn(CLAN.setsFarmeo,s))return '';
    const slug=s.toLowerCase().replaceAll("'","").replace(/[^a-z0-9]+/g,'-');
    const formato=emblemasVectoriales.has(s)?'svg':'webp';
    const nota=notaIconoSet(s);
    return '<img class="set-icon" alt="" width="24" height="24" '+(nota?'title="'+nota+'" ':'')+'src="assets/sets/'+slug+'.'+formato+'">';
}
function selectorEtapa(b){
    return select('etapa','Etapa de equipo',[['','Inicial'],['superior','Superior · piso 10+']],b.avanzado?'superior':'');
}
function criterioEspecial(b){
    const m=mage.get(b.id);
    let texto='Meticulous Tailor merece una prueba si dependes de tu especial. El par puede dar SP al iniciar el turno. Con cuatro piezas también puedes retrasar tu propia Skill 2, así que comprueba la rotación antes del cambio.';
    if(m.rol==='Sanador')texto='Flourishing Green activa sus bonos cuando muere un aliado. Puede interesar en una defensa de Arena preparada para sobrevivir a una baja. Para mantener a los cuatro con vida, prioriza la curación que se activa desde el primer turno.';
    if(m.rol==='Defensor')texto="Snowfield Warrior mejora la defensa y la movilidad al recibir golpes con cuatro piezas. Compara los golpes que realmente recibe el tanque entre turnos con la protección constante de The Great Merchant's Collection.";
    if(m.rol==='Atacante')texto='Pieces of the Void potencia la Skill 1. Pruébalo si esa habilidad concentra tu daño. Si tu rotación depende de la especial o de la Skill 2, Ominous Gear beneficia también a esos golpes.';
    return '<details><summary>¿Compensa un set especial LR?</summary><p>'+textoConSets(texto)+'</p><p>Los pisos 14 y 15 añaden especiales a la tabla de botín. Señala el set para consultar el efecto exacto. '+source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Bonos y pisos')+'</p></details>';
}
function rotuloSet(s){
    return iconoSet(s)+esc(s);
}
function nombreSet(s,grado='R'){
    const grados=Object.keys(Object.values(CLAN.setsFarmeo[s].piezas)[0]);
    if(!grados.includes(grado))grado=grados[0];
    return '<button type="button" class="set-consulta" data-conjunto="'+esc(s)+'" data-grado="'+esc(grado)+'">'+rotuloSet(s)+'</button>';
}
function textoConSets(texto){
    const nombres=Object.keys(CLAN.setsFarmeo);
    const patron=new RegExp('('+nombres.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');
    return texto.split(patron).map(s=>nombres.includes(s)?nombreSet(s):esc(s)).join('');
}

function datosPieza(p,grado,nivel){
    const datos=window.CLAN.equipo.piezas[p.objeto][grado];
    const statsDisponibles=Object.keys(datos.base);
    const preferidas=stats(p.principal).split(' o ');
    const valores=preferidas.map(stat=>stat+' +'+formaNumero(String(datos.base[stat]+datos.mejora[nivel])));
    const lineas=datos.desbloqueos.filter(n=>n<=nivel).length;
    return {principal:valores.join(' o '), opciones:statsDisponibles, lineas};
}
function ayudaPieza(b,p,grado,nivel,cantidad){
    const info=datosPieza(p,grado,nivel);
    const alternativa=info.opciones.length>1?'Puede salir con '+info.opciones.join(' o ')+'. ':'';
    const bonos=window.CLAN.equipo.bonos[p.set];
    return '<small class="tip-kicker">Pieza '+p.numero+' · '+esc(p.esquina)+' · '+esc(grado)+' +'+nivel+'</small>'+
        '<strong class="tip-name">'+esc(p.objeto)+'</strong><div class="tip-main"><span>Principal recomendada</span><b>'+esc(info.principal)+'</b></div>'+
        '<p class="tip-roll">'+esc(alternativa)+info.lineas+' '+(info.lineas===1?'substat aleatoria disponible.':'substats aleatorias disponibles.')+'</p>'+
        '<p><b>Substats a buscar</b><br>'+esc(stats(b.substats).replace(/\s*>\s*/g,' → ').replace(/\.$/,''))+'</p>'+
        '<strong class="tip-set">'+rotuloSet(p.set)+'</strong>'+
        Object.entries(bonos).map(([umbral,texto])=>'<div class="tip-bonus"><b>'+umbral+' piezas · '+(cantidad>=Number(umbral)?'Activo':'Faltan '+(Number(umbral)-cantidad))+'</b><span>'+esc(texto)+'</span></div>').join('');
}
function controlesEquipo(b,grado,nivel){
    const grados=Object.keys(window.CLAN.equipo.piezas[b.piezas[0].objeto]).filter(g=>b.piezas.every(p=>CLAN.equipo.piezas[p.objeto][g]));
    const mejoras=window.CLAN.equipo.piezas[b.piezas[0].objeto][grado].mejora;
    return '<div class="gear-ref">'+select('grado-pieza','Rareza de pieza',grados.map(g=>[g,g]),grado)+
        select('mejora-pieza','Mejora de pieza',mejoras.map((_,i)=>[String(i),'+'+i]),String(nivel))+'</div>';
}
function board(b,sets,grado,nivel){
    const nombres=Object.keys(sets);
    const tiles=b.piezas.map(p=>{
        const [w,h]=p.huella.split(' × ').map(Number);
        const celda='grid-column:'+(p.esquina.charCodeAt(0)-64)+' / span '+w+';grid-row:'+p.esquina.slice(1)+' / span '+h;
        return '<button type="button" class="piece set-'+nombres.indexOf(p.set)+'" data-pieza="'+p.numero+'" aria-label="'+esc('Pieza '+p.numero+', '+p.objeto+', '+p.esquina)+'" aria-describedby="tip-pieza-'+p.numero+'" style="'+celda+'"><b>'+p.numero+'</b><img src="'+esc(p.icono)+'" alt=""></button>';
    }).join('');
    const tips=b.piezas.map(p=>'<div role="tooltip" hidden class="gear-tip" id="tip-pieza-'+p.numero+'">'+ayudaPieza(b,p,grado,nivel,sets[p.set])+'</div>').join('');
    const abiertas=b.avanzado?.abiertas;
    const alto=abiertas?1+Math.floor(Math.max(...abiertas)/8):5;
    const filas=Array.from({length:alto},(_,i)=>i+1);
    const bloqueadas=abiertas?filas.flatMap(y=>Array.from({length:6},(_,x)=>abiertas.includes((y-1)*8+x)?'':'<div class="blocked" style="grid-column:'+(x+1)+';grid-row:'+y+'"></div>')).join(''):'<div class="blocked" style="grid-column:5 / span 2;grid-row:5"></div>';
    return '<div class="boardframe"><div class="boardletters" aria-hidden="true"><i></i>'+[...'ABCDEF'].map(x=>'<b>'+x+'</b>').join('')+'</div><div class="boardwrap"><div class="boardnums" style="grid-template-rows:repeat('+alto+',1fr)" aria-hidden="true">'+filas.map(n=>'<b>'+n+'</b>').join('')+'</div><div class="board" style="grid-template-rows:repeat('+alto+',1fr);aspect-ratio:6/'+alto+'" role="group" aria-label="Tablero de equipo, seis columnas y '+alto+' filas">'+tiles+bloqueadas+'</div></div>'+tips+'</div>';
}
function equipoBuild(b,grado=b.avanzado?'SSR':'R',nivel=0){
    const sets={};
    for(const p of b.piezas)sets[p.set]=(sets[p.set]||0)+1;
    const leyenda=Object.entries(sets).map(([s,n],i)=>'<div class="setlegend set-'+i+'"><b>'+n+'×</b><div><strong>'+nombreSet(s,grado)+'</strong><small>Piezas '+b.piezas.filter(p=>p.set===s).map(p=>p.numero).join(', ')+'</small></div></div>').join('');
    const filas=b.piezas.map(p=>'<li data-fila-pieza="'+p.numero+'"><span>'+esc(p.esquina)+'</span><strong>'+esc(p.objeto)+'</strong><b>'+esc(datosPieza(p,grado,nivel).principal)+'</b><small>'+farmeoPieza(p)+'</small></li>').join('');
    return '<div class="buildgrid"><div><div class="boardlabel">Tablero de equipo</div>'+board(b,sets,grado,nivel)+
        '<p class="board-help">Señala una pieza o enfócala con Tab para ver sus stats y bonos. Haz clic para fijar la ayuda.</p><p class="caption">'+(b.avanzado?'Las seis piezas caben desde SSR rango '+b.avanzado.rango+' y también en un mago UR o LR. Si aún te faltan casillas, empieza por el primer par.':'SSR rango 0 o SR rango 4 · E5 y F5 bloqueadas')+'</p>'+
        (b.avanzado?'':b.transicion.map(x=>'<p class="caption">'+inline(x)+'</p>').join(''))+'</div><div><div class="sethead">'+leyenda+'</div>'+
        '<p class="prior"><b>Substats por prioridad</b>'+esc(stats(b.substats))+'</p>'+controlesEquipo(b,grado,nivel)+
        '<div class="piece-head"><span>Pieza y posición</span><span>Main stat</span><span>Piso LR</span></div><ol class="parts">'+filas+'</ol>'+
        '<p class="caption">Cuando aparecen dos pisos, repite el 15 si lo completas con regularidad. Mientras tanto, usa el 12.</p>'+
        button(rutaPersonaje(b,new URLSearchParams(b.enfoque?{enfoque:b.enfoque}:{})),'Dónde farmear esta build','textlink')+
        '<details class="gear-upgrade-help"><summary>Cuándo invertir en esta pieza</summary><p><strong>Para activar el set,</strong> cuenta las piezas equipadas. El bono de 2 o 4 piezas se mantiene en todas las rarezas del mismo set. Al principio puedes completar el bono con una pieza de menor rareza.</p><p><strong>Para mejorar las stats,</strong> comprueba primero la principal. A +4, +8 y +12 se abre una substat más. Las piezas R, SR y SSR llegan a +4, las UR a +8 y las LR a +12. Solo una LR con sus cuatro substats desbloqueadas permite cambiarlas con piedras.</p><p>Los accesorios van aparte y requieren que el mago haya alcanzado LR. '+source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Mejoras, substats y accesorios')+'</p></details>'+
        '<p class="gear-sources">'+source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Bonos de set')+' · '+source('https://www.hideoutgacha.com/games/black-clover-m/build-planner','Valores de equipo')+'</p></div></div>';
}

let piezaAbierta=null, piezaFijada=false, cierrePieza;
function cerrarAyudaPieza(){
    clearTimeout(cierrePieza);
    if(!piezaAbierta)return;
    const {boton,tip,fila}=piezaAbierta;
    tip.hidden=true;boton.classList.remove('consultada');fila?.classList.remove('consultada');
    piezaAbierta=null;piezaFijada=false;
}
function colocarAyudaPieza(){
    if(!piezaAbierta)return;
    const {boton,tip}=piezaAbierta,rect=boton.getBoundingClientRect(),gap=8;
    const ancho=document.documentElement.clientWidth, alto=document.documentElement.clientHeight;
    if(rect.bottom<=0||rect.top>=alto){cerrarAyudaPieza();return;}
    const w=tip.offsetWidth,h=tip.offsetHeight;
    let x=rect.right+gap,y=rect.top;
    const borde=boton.closest('.board').getBoundingClientRect().right;
    if(borde+gap+w+gap<=ancho)x=borde+gap;
    if(x+w+gap>ancho){
        if(rect.left-w>=2*gap)x=rect.left-w-gap;
        else {x=Math.max(gap,Math.min(rect.left,ancho-w-gap));y=rect.bottom+gap+h<=alto?rect.bottom+gap:rect.top-h-gap;}
    }
    tip.style.left=x+'px';tip.style.top=Math.max(gap,Math.min(y,alto-h-gap))+'px';
}
function mostrarAyudaPieza(boton){
    clearTimeout(cierrePieza);
    if(piezaAbierta?.boton===boton)return;
    cerrarAyudaPieza();
    const tip=document.getElementById(boton.getAttribute('aria-describedby'));
    const fila=boton.closest('.buildgrid').querySelector('[data-fila-pieza="'+boton.dataset.pieza+'"]');
    piezaAbierta={boton,tip,fila};tip.hidden=false;boton.classList.add('consultada');fila?.classList.add('consultada');
    colocarAyudaPieza();
}
function diferirCierrePieza(){
    clearTimeout(cierrePieza);
    cierrePieza=setTimeout(()=>{
        if(!piezaAbierta||piezaFijada)return;
        const {boton,tip}=piezaAbierta;
        if(!boton.matches(':hover,:focus-visible')&&!tip.matches(':hover'))cerrarAyudaPieza();
    },180);
}
// El scroll del foco puede generar pointerover bajo un ratón inmóvil.
// Solo un movimiento del usuario debe cambiar la pieza elegida con el teclado.
let ultimaPiezaRaton=null;
document.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const boton=e.target.closest('[data-pieza]');
    if(boton&&boton!==ultimaPiezaRaton&&!piezaFijada)mostrarAyudaPieza(boton);
    ultimaPiezaRaton=boton;
    if(e.target.closest('.gear-tip'))clearTimeout(cierrePieza);
});
document.addEventListener('pointerout',e=>{
    if(e.target.closest('[data-pieza],.gear-tip'))diferirCierrePieza();
});
document.addEventListener('focusin',e=>{
    const boton=e.target.closest('[data-pieza]');
    if(boton){
        const rect=boton.getBoundingClientRect();
        if(rect.bottom<=0||rect.top>=document.documentElement.clientHeight)
            boton.scrollIntoView({block:'nearest',inline:'nearest'});
        mostrarAyudaPieza(boton);
    }
    else cerrarAyudaPieza();
});
document.addEventListener('focusout',e=>{
    if(e.target.closest('[data-pieza]')&&!e.relatedTarget)cerrarAyudaPieza();
});
document.addEventListener('click',e=>{
    const boton=e.target.closest('[data-pieza]');
    if(boton){
        if(piezaAbierta?.boton===boton && piezaFijada)cerrarAyudaPieza();
        else {mostrarAyudaPieza(boton);piezaFijada=true;}
    }else if(!e.target.closest('.gear-tip'))cerrarAyudaPieza();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&piezaAbierta){cerrarAyudaPieza();e.preventDefault();}});
window.addEventListener('scroll',colocarAyudaPieza,{passive:true});
window.addEventListener('resize',colocarAyudaPieza);
