'use strict';

function buildDeModo(b,enfoque,etapa){
    if(!b || !['pvp','pve'].includes(enfoque))return b;
    const clave=enfoque==='pvp'?'Arena':'PvE',final=b.finales[clave];
    if(etapa==null || ((etapa==='mixto'||esPen(etapa))&&!final.planes[etapa]))etapa=final.recomendada;
    if(b.id==='123601')etapa=enfoque==='pve'&&['siete','superior'].includes(etapa)?'siete':'perjuicios';
    if(b.id==='123401'&&etapa==='superior')etapa='siete';
    const completo=Object.hasOwn(final.planes,etapa);
    const avanzado=completo?final.planes[etapa]:etapa==='superior'?b.superior[clave]:null;
    return {...b,enfoque,clave,final,completo,etapa:avanzado?etapa:'',avanzado,piezas:avanzado?.piezas||b.piezasModo[clave],substats:avanzado?.prioridad||b.ajustes[clave].prioridad};
}
function buildDeRuta(q){
    const b=buildDeModo(builds.find(x=>x.id===q.get('build')),q.get('enfoque')==='pvp'?'pvp':'pve',q.get('etapa'));
    if(!b)return b;
    return {...b,piezas:b.piezas.filter(p=>!p.libre),libres:b.piezas.filter(p=>p.libre)};
}
const paresAtaque=[
    ['siete','Crítico','Resolute Judge','Si aún te faltan críticos','CRIT Rate +10 % · CRIT DMG +5 %'],
    ['defpen','DEF PEN','Chilling Breath','Contra DEF alta','DEF PEN +10 % · PEN y ACC +5 %'],
    ['pen','PEN y ACC',"Nature's Wonders",'Si el rival activa DMG RES a menudo o tiene poca Endurance','PEN y ACC +10 %']
];
function etapasFinales(b,todas=false){
    const f=b.final||b.finales.PvE;
    const ataque=paresAtaque.filter(([k])=>todas||k===(esPen(b.etapa)?b.etapa:'siete')).map(([k,t])=>[k,'7 · '+t]);
    if(b.id==='123601')return [['perjuicios','7 · Perjuicios'],...(b.enfoque==='pve'?[['siete','7 · Resistencia']]:[])];
    if(b.id==='123401')return [['siete','7 · Resistencia'],['ocho','8 · Más substats']];
    return [['superior','7 · Superior'],...(f.planes.mixto?[['mixto',f.planes.mixto.piezas[0].set==="Traveler's Essentials"?'7 · Apertura':'7 · Equilibrio']]:[]),
        ...(f.pruebaPen?ataque:[['siete',f.planes.siete.piezas[0].set==='Secret of the Deep Sea'?'7 · Curación':'7 · Resistencia']]),...(f.planes.rescate?[['rescate','7 · Rescate']]:[]),['ocho','8 · Más substats']];
}
function esPen(k){return k==='pen'||k==='defpen';}
function elegirPar(b,url){
    if(!b.final.pruebaPen)return '';
    const opciones=paresAtaque.map(([k,t,set,uso,bono])=>{
        const activo=b.etapa===k;
        return '<a data-par="'+k+'" href="'+esc(url(k))+'"'+(activo?' aria-current="true"':'')+'>'+
            '<strong>'+rotuloSet(set)+'</strong><span>'+esc(bono)+'</span><small>'+esc(uso)+(activo?' · En uso':b.final.recomendada===k?' · Recomendado':'')+'</small></a>';
    }).join('');
    return '<section class="pair-picker"><h3>Elige el tercer par del tablero de 7 piezas de ataque</h3>'+
        '<div role="group" aria-label="Elegir tercer par ofensivo">'+opciones+'</div>'+
        '<details><summary>Cuándo cambiar crítico por penetración</summary>'+
        '<p>'+textoConSets(b.final.pruebaPen)+'</p>'+
        '<p>Los tres tableros mantienen dos piezas de '+nombreSet('Ominous Gear','LR')+', dos de '+nombreSet("Magic Beast\'s Nightmare",'LR')+' y una libre. Solo cambian las piezas 5 y 6. Si vienes de otro tablero, revisa también la velocidad y la resistencia que pierdes.</p>'+
        '<p><b>Crítico.</b> Conserva este par si tu atacante depende de los críticos y todavía falla demasiados. Al cambiarlo pierdes 10 puntos de CRIT Rate y 5 de CRIT DMG.</p>'+
        '<p><b>DEF PEN.</b> Ignora parte de la DEF sin que Endurance reduzca esa penetración. Si tus aliados ya reducen mucho la DEF, el beneficio puede ser menor.</p>'+
        '<p><b>PEN y ACC.</b> Endurance puede limitar la PEN. ACC reduce la probabilidad de que el rival active DMG RES y reciba un 30 % menos de daño. Este par interesa si alguna de esas dos mejoras cambia el resultado. No aporta DEF PEN con dos piezas.</p>'+
        '<p>Compara el daño medio de varias rotaciones con el mismo rival, beneficios y SP. No hay un umbral universal confirmado. '+source('https://www.hideoutgacha.com/games/black-clover-m/beginner-guide','Estadísticas')+' · '+source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Bonos')+' · '+source('https://www.hideoutgacha.com/games/black-clover-m/damage-calculator','Simular daño')+'</p></details></section>';
}
function selectorEtapa(b){
    if(b.id==='123601')return b.enfoque==='pvp'?'':select('etapa','Etapa de equipo', [['perjuicios','Perjuicios · Recomendada'],['siete','Resistencia · Alternativa']],b.etapa);
    const rec=(b.final||b.finales.PvE).recomendada;
    return select('etapa','Etapa de equipo',[['','7 · Inicial'],...etapasFinales(b,true).map(([k,v])=>[k,v+(k===rec?' · Recomendada':'')])],b.etapa||'');
}
function bonosActivos(piezas){
    const grupos=new Map();
    for(const p of piezas)grupos.set(p.set,(grupos.get(p.set)||0)+1);
    return [...grupos].filter(([,n])=>n>=2).map(([s,n])=>{
        const bonos=Object.entries(CLAN.equipo.bonos[s]).filter(([min])=>n>=Number(min)).map(([,texto])=>esc(texto));
        return '<li>'+n+' × '+nombreSet(s,'LR')+' · '+bonos.join(' ')+'</li>';
    }).join('');
}
// Resumen de los bonos que distinguen los tableros. Los valores completos están en el desglose.
function rasgoTablero(piezas){
    const tiene=(s,n)=>piezas.filter(p=>p.set===s).length>=n;
    if(tiene("Traveler's Essentials",4))return 'SPD +4 % en el primer turno';
    if(tiene('Flourishing Green',4))return 'Movilidad y 4 SP al caer un aliado';
    if(tiene('Ominous Gear',4))return 'Daño +15 % y principales de HP y DEF';
    if(tiene('Chilling Breath',2))return 'Ignora un 10 % de DEF · PEN y ACC +5 %';
    if(tiene("Nature's Wonders",2))return 'PEN y ACC +10 %';
    if(tiene('Resolute Judge',2))return 'CRIT Rate +10 % y CRIT DMG +5 % extra';
    if(tiene("The Great Merchant's Collection",4))return 'Fortificación y DEF del set de cuatro';
    if(piezas.length===8)return 'Hasta 5 substats extra a T4 frente a 7';
    if(tiene('Secret of the Deep Sea',2))return 'Curación +25 % y par de HP';
    return 'Pares de HP y DEF para sobrevivir';
}
function resumenTableros(b,etapas,planes,principal,totales){
    const rec=b.final.recomendada;
    const tarjetas=etapas.map(([k,v])=>{
        const piezas=planes[k].piezas,t=totales(piezas,0);
        const cifras=[principal,'DEF','HP'].filter(s=>t[s]).map(s=>formaNumero(String(t[s]))+' '+esc(s)).join(' · ');
        const estado=[k===rec?'Recomendada':'',k===b.etapa?'En Equipamiento':''].filter(Boolean).join(' · ');
        return '<a class="board-choice" href="'+esc(withQuery({etapa:k,enfoque:b.enfoque,comparar:null}))+'"'+(k===b.etapa?' aria-current="true"':'')+'>'+
            '<strong>'+esc(v.replace(' · ',' piezas · '))+'</strong><span>'+esc(rasgoTablero(piezas))+'</span><span class="board-values">'+cifras+'</span>'+'<small>'+estado+'</small>'+'</a>';
    }).join('');
    const activos=lista=>{
        const efectos=[];
        for(const s of new Set(lista.map(p=>p.set))){
            const n=lista.filter(p=>p.set===s).length;
            for(const [min,efecto] of Object.entries(CLAN.equipo.bonos[s])){
                if(n>=Number(min))efectos.push(s==="Traveler's Essentials"?
                    (min==='2'?'SPD +20 % durante un turno si sufres un estado alterado.':'SPD +4 % en el primer turno.'):efecto);
            }
        }
        return efectos;
    };
    const cambios=etapas.filter(([k])=>planes[k].piezas.length===7).map(([k,v])=>{
        const a=totales(planes[k].piezas,0),z=totales(planes.ocho.piezas,0);
        const delta=[principal,'DEF','HP'].map(s=>[s,(z[s]||0)-(a[s]||0)]).filter(([,n])=>n)
            .map(([s,n])=>(n>0?'+':'−')+formaNumero(String(Math.abs(n)))+' '+esc(s)).join(', ');
        const antes=activos(planes[k].piezas),despues=activos(planes.ocho.piezas);
        const pierde=antes.filter(x=>!despues.includes(x)),gana=despues.filter(x=>!antes.includes(x));
        return '<div><b>Desde '+esc(v.replace('7 · ','7 piezas · '))+'</b> '+delta+
            '<span>'+(pierde.length?'Bonos que pierdes · '+esc(pierde.join(' ')):'')+
            (gana.length?' Bonos que ganas · '+esc(gana.join(' ')):'')+'</span></div>';
    }).join('');
    return '<div role="group" class="board-options" aria-label="Elegir tablero de equipo">'+tarjetas+'</div>'+
        '<div class="board-delta"><strong>Al pasar a 8 piezas</strong>'+cambios+'</div>'+
        '<small class="board-basis">Recomendación provisional · Principales LR +12 sin trascender, antes de bonos y substats.</small>';
}
function compararFinales(b){
    const etapas=etapasFinales(b,true),rec=b.final.recomendada;
    const enlace=(k,v)=>'<a href="'+esc(withQuery({etapa:k,enfoque:b.enfoque}))+'"'+(b.etapa===k?' aria-current="true"':'')+'>'+esc(v)+'</a>';
    const recomendada=etapas.find(([k])=>k===rec)[1];
    if(!b.avanzado)return '<p class="late-entry">Con el tablero completo en '+b.clave+' recomendamos '+enlace(rec,recomendada)+'. '+'<a href="'+esc(withQuery({etapa:rec,enfoque:b.enfoque,comparar:'1'}))+'">Comparar 7 y 8 piezas</a>'+'</p>';
    const planes={superior:b.superior[b.clave],...b.final.planes};
    const principal=stats(b.piezas[0].principal);
    const totales=(piezas,t)=>{
        const sum={};
        for(const p of piezas){
            const d=CLAN.equipo.piezas[p.objeto].LR,k=stats(p.principal);
            sum[k]=(sum[k]||0)+d.base[k.split(' o ')[0]]+d.mejora[12]+d.trans[t];
        }
        return sum;
    };
    const filas=etapas.map(([k,v])=>{
        const piezas=planes[k].piezas,a=totales(piezas,0),z=totales(piezas,4);
        return '<tr><th scope="row">'+enlace(k,v)+'</th>'+[a[principal],z[principal],z.DEF,z.HP].map(x=>'<td>'+formaNumero(String(x||0))+'</td>').join('')+'</tr>';
    }).join('');
    return '<section class="late-plan">'+
        resumenTableros(b,etapasFinales(b),planes,principal,totales)+elegirPar(b,k=>withQuery({etapa:k,enfoque:b.enfoque,comparar:null}))+'<p>'+textoConSets(b.final.uso)+' '+textoConSets(b.avanzado.motivo)+'</p>'+
        '<details'+(splitRoute().q.get('comparar')==='1'?' open':'')+'><summary>Ver bonos completos, trascendencia y fuentes</summary><div class="late-scroll" tabindex="0" role="region" aria-label="Comparativa de equipo"><table><thead><tr><th>Tablero</th><th>'+esc(principal)+' T0</th><th>'+esc(principal)+' T4</th><th>DEF T4</th><th>HP T4</th></tr></thead><tbody>'+filas+'</tbody></table></div>'+
        '<p class="caption">Suma de principales LR +12 sin trascender (T0) y con trascendencia máxima (T4). No incluye bonos, accesorios ni substats. Si hay dos tipos de ataque, el total supone que eliges el mismo en todas las piezas.</p>'+
        etapas.map(([k,v])=>'<p><b>'+enlace(k,v)+'</b> · '+textoConSets(planes[k].motivo)+'</p><ul class="active-bonuses">'+bonosActivos(planes[k].piezas)+'</ul>').join('')+
        '<p>Una pieza LR +12 admite cuatro substats y una quinta a T4. Los cuadrados tienen límites menores en algunas líneas de crítico. Compara la misma habilidad contra el mismo objetivo, con los mismos beneficios y SP.</p>'+
        (planes.siete.piezas.some(p=>p.set==='Resolute Judge')?
        '<p><b>Cuándo pasar a ocho.</b> A LR +12 pierdes 199 de ataque plano frente a siete de ataque (235 a T4), además del tercer par. La pieza extra puede compensarlo con ATK % o MATK %, crítico y penetración. Comprueba el daño medio de la rotación completa.</p>'+
        '<p>Si vienes de cuatro '+nombreSet('Ominous Gear','LR')+', el umbral es distinto. Si el 15 % multiplica el daño por separado, un golpe de 100.000 antes del bono pasa a 115.000. La nueva build debe superar ese resultado contra el mismo rival. Otros modificadores pueden cambiar el umbral. '+source('https://www.hideoutgacha.com/games/black-clover-m/damage-calculator','Calculadora de daño')+'</p>':'')+
        '<p><b>Equipo observado en la beta.</b> '+(b.betaEquipo?textoConSets(b.betaEquipo.sets.join(' + '))+' fue la combinación más usada ('+b.betaEquipo.cuentas+' cuentas). Hideout no separa esos sets por modo.':'Sin combinación publicada para esta variante en la muestra consultada.')+' '+source(b.fuente_build,'Hideout · beta del 25 de noviembre')+'</p>'+
        '<p>La '+source('https://www.taptap.cn/moment/738782424116232780','guía china de TapTap')+' propone mezclar pares durante la progresión. El '+source('https://www.reddit.com/r/BlackCloverMobile/comments/1g2w45o/','debate sobre ocho piezas')+' destaca la quinta substat. Son referencias de otras versiones.</p>'+
        '<p class="caption">ARISE '+(b.paginas_pdf.length?'(págs. '+b.paginas_pdf[0]+'–'+(b.paginas_pdf[0]+1)+')':'(sin ficha equivalente identificada)')+' sirve de referencia para la colocación. Aplicamos los bonos de Undead.</p></details></section>';
}
function iconoSet(s){
    if(!Object.hasOwn(CLAN.setsFarmeo,s))return '';
    const slug=s.toLowerCase().replaceAll("'","").replace(/[^a-z0-9]+/g,'-');
    return '<img class="set-icon" alt="" width="24" height="24" src="assets/sets/'+slug+'.webp?v=undead-1">';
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
    const alternativa=(p.libre?'Pieza libre. El set mostrado es intercambiable. ':'')+(info.opciones.length>1?'Puede salir con '+info.opciones.join(' o ')+'. ':'');
    const bonos=window.CLAN.equipo.bonos[p.set];
    return '<small class="tip-kicker">Pieza '+p.numero+' · '+esc(p.esquina)+' · '+esc(grado)+' +'+nivel+'</small>'+
        '<strong class="tip-name">'+(p.libre?'Ejemplo de pieza libre · ':'')+esc(p.objeto)+'</strong><div class="tip-main"><span>Principal recomendada</span><b>'+esc(info.principal)+'</b></div>'+
        '<p class="tip-roll">'+esc(alternativa)+info.lineas+' '+(info.lineas===1?'substat aleatoria disponible.':'substats aleatorias disponibles.')+'</p>'+
        '<p><b>Substats a buscar</b><br>'+esc(stats(b.substats).replace(/\s*>\s*/g,' → ').replace(/\.$/,''))+'</p>'+
        '<strong class="tip-set">'+rotuloSet(p.set)+'</strong>'+
        Object.entries(bonos).map(([umbral,texto])=>'<div class="tip-bonus"><b>'+umbral+' piezas · '+(cantidad>=Number(umbral)?'Activo':'Faltan '+(Number(umbral)-cantidad))+'</b><span>'+esc(texto)+'</span></div>').join('');
}
function controlesEquipo(b,grado,nivel){
    const grados=Object.keys(window.CLAN.equipo.piezas[b.piezas[0].objeto]).filter(g=>(!b.avanzado||!['R','SR'].includes(g))&&b.piezas.every(p=>CLAN.equipo.piezas[p.objeto][g]));
    const mejoras=window.CLAN.equipo.piezas[b.piezas[0].objeto][grado].mejora;
    return '<div class="gear-ref">'+select('grado-pieza','Rareza de pieza',grados.map(g=>[g,g]),grado)+
        select('mejora-pieza','Mejora de pieza',mejoras.map((_,i)=>[String(i),'+'+i]),String(nivel))+'</div>';
}
function board(b,sets,grado,nivel){
    const nombres=Object.keys(sets);
    const tiles=b.piezas.map(p=>{
        const [w,h]=p.huella.split(' × ').map(Number);
        const celda='grid-column:'+(p.esquina.charCodeAt(0)-64)+' / span '+w+';grid-row:'+p.esquina.slice(1)+' / span '+h;
        return '<button type="button" class="piece set-'+(p.libre?'libre':nombres.indexOf(p.set))+'" data-pieza="'+p.numero+'" aria-label="'+esc('Pieza '+p.numero+', '+p.objeto+', '+p.esquina)+'" aria-describedby="tip-pieza-'+p.numero+'" style="'+celda+'"><b>'+p.numero+'</b><img src="'+esc(p.icono)+'" alt=""></button>';
    }).join('');
    const tips=b.piezas.map(p=>'<div role="tooltip" hidden class="gear-tip" id="tip-pieza-'+p.numero+'">'+ayudaPieza(b,p,grado,nivel,sets[p.set])+'</div>').join('');
    const abiertas=b.distribucion.abiertas;
    const alto=abiertas?1+Math.floor(Math.max(...abiertas)/8):5;
    const filas=Array.from({length:alto},(_,i)=>i+1);
    const bloqueadas=abiertas?filas.flatMap(y=>Array.from({length:6},(_,x)=>abiertas.includes((y-1)*8+x)?'':'<div class="blocked" style="grid-column:'+(x+1)+';grid-row:'+y+'"></div>')).join(''):'<div class="blocked" style="grid-column:5 / span 2;grid-row:5"></div>';
    return '<div class="boardframe"><div class="boardletters" aria-hidden="true"><i></i>'+[...'ABCDEF'].map(x=>'<b>'+x+'</b>').join('')+'</div><div class="boardwrap"><div class="boardnums" style="grid-template-rows:repeat('+alto+',1fr)" aria-hidden="true">'+filas.map(n=>'<b>'+n+'</b>').join('')+'</div><div class="board" style="grid-template-rows:repeat('+alto+',1fr);aspect-ratio:6/'+alto+'" role="group" aria-label="Tablero de equipo, seis columnas y '+alto+' filas">'+tiles+bloqueadas+'</div></div>'+tips+'</div>';
}
function compacto(plan){
    if(!plan)return '';
    return '<details><summary>Si aún necesitas jugar con 6 piezas</summary><p>Desde SSR de rango '+plan.rango+' puedes conservar los bonos con esta colocación. Las coordenadas indican la esquina superior izquierda.</p><ul>'+
        plan.piezas.map(p=>'<li><b>'+p.esquina+'</b> · '+esc(p.objeto)+' · '+esc(p.principal)+'</li>').join('')+'</ul></details>';
}
function equipoBuild(b,grado=b.completo?'LR':'SSR',nivel=b.completo?12:0){
    const distribucion=b.avanzado||b.inicio[b.clave][['R','SR'].includes(grado)?'bajo':'alto'];
    b={...b,distribucion,piezas:distribucion.piezas};
    const sets={};
    for(const p of b.piezas)sets[p.set]=(sets[p.set]||0)+1;
    const leyenda=Object.entries(sets).filter(([,n])=>n>1).map(([s,n],i)=>'<div class="setlegend set-'+i+'"><b>'+n+'×</b><div><strong>'+nombreSet(s,grado)+'</strong><small>Piezas '+b.piezas.filter(p=>p.set===s).map(p=>p.numero).join(', ')+'</small></div></div>').join('');
    const libres=b.piezas.filter(p=>p.libre);
    const comodines=libres.length?'<div class="setlegend set-libre"><b>'+libres.length+'×</b><div><strong>Set libre</strong>'+
        libres.map(p=>'<small>Pieza '+p.numero+' · '+esc(p.huella)+' · '+esc(p.principal)+'</small>').join('')+'</div></div>':'';
    const filas=b.piezas.map(p=>'<li data-fila-pieza="'+p.numero+'"><span>'+esc(p.esquina)+'</span><strong>'+esc(p.objeto)+(p.libre?' · libre':'')+'</strong><b>'+esc(datosPieza(p,grado,nivel).principal)+'</b><small>'+(p.libre?'Cualquier set':farmeoPieza(p))+'</small></li>').join('');
    return '<div class="buildgrid"><div><div class="boardlabel">Tablero de equipo</div>'+board(b,sets,grado,nivel)+
        '<p class="board-help">Señala una pieza para ver sus bonos. Pulsa para fijarlos.</p><p class="caption">'+distribucion.abiertas.length+' casillas · Mago SSR de rango '+distribucion.rango+' o superior. Las piezas grises son ejemplos. Puedes usar otras del mismo tamaño y con la misma estadística principal.</p>'+
        (distribucion.cambio?'<p>'+esc(distribucion.cambio)+(distribucion.cambio.includes('(DEF)')?' Si necesitas esa DEF para sobrevivir, conserva las seis.':'')+'</p>':'')+
        compacto(distribucion.compacto)+'</div><div><div class="sethead">'+leyenda+comodines+'</div>'+
        '<p class="prior"><b>Substats por prioridad</b>'+esc(stats(b.substats))+'</p>'+controlesEquipo(b,grado,nivel)+accesoriosPerfil(mage.get(b.id),b.enfoque)+
        '<details class="piece-list"><summary>Piezas, estadísticas y pisos</summary><div class="piece-head"><span>Pieza y posición</span><span>Main stat</span><span>Piso LR</span></div><ol class="parts">'+filas+'</ol></details>'+
        button(rutaPersonaje(b,new URLSearchParams(b.enfoque?{enfoque:b.enfoque}:{})),b.avanzado?'Dónde farmear esta build':'Dónde farmear esta build desde SSR','textlink')+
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
