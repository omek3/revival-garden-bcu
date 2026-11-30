'use strict';

// Prioridades editoriales del kit base, no porcentajes ni estimaciones de daño.
// Cada fila sigue el orden de los cinco objetivos de combate que se indican aquí.
const objetivosPareja=['ataque','defensa','jefe','oleada','avance'];
const valorEfecto={
    velocidad:    [7,7,2,4,6], frenado:    [5,5,1,3,4],
    control:      [6,5,1,2,4], provocacion:[4,5,1,1,5],
    quitarSP:     [7,4,1,2,3], antibarrera:[6,2,2,1,3],
    antibuff:     [4,3,3,1,3], desgaste:   [3,2,4,2,3],
    vulnerabilidad:[5,4,7,2,5],penetracion:[4,4,6,3,4],
    potenciar:    [2,2,3,2,2], remate:    [3,3,5,2,3],
    proteger:     [3,6,2,1,6], golpe:     [2,2,3,3,2],
    ofensivaDuo:  [6,5,7,6,5], ritmoGrupo:[7,6,3,6,6]
};
const efectoNormal={
    103301:'penetracion',105001:'remate',120801:'potenciar',116101:'antibuff',
    107101:'quitarSP',112101:'remate',123401:'control',123601:'frenado',
    120601:'provocacion',112201:'remate',109101:'vulnerabilidad',101004:'remate',
    128102:'antibuff',100201:'potenciar',100401:'remate',103201:'potenciar',
    103501:'remate',103601:'desgaste',107201:'remate',100901:'potenciar',
    100701:'potenciar',100801:'penetracion',103101:'proteger',100102:'antibarrera',
    100502:'antibarrera',103202:'potenciar',100501:'golpe',109201:'golpe'
};
const efectoExclusivo={
    105001:'remate',100501:'ofensivaDuo',123401:'provocacion',123601:'velocidad',
    107101:'vulnerabilidad',112101:'ofensivaDuo',109101:'remate',109201:'proteger',
    100901:'ritmoGrupo',100801:'proteger',100201:'proteger',103201:'proteger',
    101004:'ofensivaDuo',100401:'desgaste'
};
const criterioModo={
    ataque:'Controlar al rival antes de su especial y conservar una respuesta contra sus barreras.',
    defensa:'Priorizar efectos fiables que protejan al grupo o retrasen al rival. En defensa, la IA decide quién inicia y cuándo.',
    jefe:'Preparar daño contra un solo blanco. Comprueba sus inmunidades y reserva la especial de apertura si aporta más daño.',
    oleada:'Ahorrar acciones contra varios enemigos. Si la oleada cae con las habilidades normales, guarda los 6 SP.',
    avance:'Ganar tiempo para sobrevivir al siguiente golpe y dejar disponibles la cura o la barrera.'
};
function objetivoPareja(modo){
    if(modo==='arena-ataque')return 'ataque';
    if(modo==='arena-defensa')return 'defensa';
    if(['jefe-diario','jefes-historia'].includes(modo))return 'jefe';
    if(['bosque','historia','patrulla'].includes(modo)||modo.startsWith('distrito-')||modo.startsWith('caverna-'))return 'oleada';
    return 'avance';
}
function evaluarInicio(m,otro,modo,grupo){
    const a=accionPareja(m,otro),objetivo=objetivoPareja(modo);
    const exclusivo=a?.tipo==='Ataque conjunto';
    const categoria=(exclusivo?efectoExclusivo:efectoNormal)[m.id];
    if(!a||!categoria)return null;
    let valor=valorEfecto[categoria][objetivosPareja.indexOf(objetivo)];
    let condicion=(exclusivo?usoConjunto:usoCombinado)[m.id];
    if(!exclusivo && m.id==='101004'){
        const aplicaContinuo=grupo.some(x=>['100501','112101','112201','107101','100401','105001','109101','120601'].includes(x.id));
        if(!aplicaContinuo){
            valor-=3;
            condicion='Tu formación no prepara daño continuo con sus habilidades base. Guarda este golpe para un enemigo que ya lo sufra.';
        }
    }
    // Cuando la mejora se aplica al golpe del compañero, importa quién lo ejecuta.
    const atacante=otro.rol==='Atacante';
    if(categoria==='potenciar'){
        const stat=['120801','100701'].includes(m.id)?'MATK':'ATK';
        const preferida=builds.find(b=>b.id===otro.id)?.substats.match(/\b(MATK|ATK)\s*%/)?.[1];
        if(atacante && preferida===stat){
            valor+=5;
            condicion='El golpe de '+otro.nombre+' aprovecha el bono de '+stat+' según su build. El compañero conserva sus SP para la especial.';
        }else if(atacante)valor+=1;
        if(m.id==='103201' && objetivo==='avance')valor+=2; // también cura al compañero
    }
    if(['penetracion','ofensivaDuo'].includes(categoria)&&atacante)valor+=2;
    if(objetivo==='oleada' && a.objetivo.startsWith('Todos los enemigos'))valor+=3;
    if(['103202','120601','100201'].includes(m.id)){
        if(objetivo==='avance'||objetivo==='defensa')valor-=2;
        if(categoria==='potenciar'&&m.id==='103202'&&!condicion.includes('resucitar'))condicion+=' Reserva la especial de Mimosa si prevés una baja.';
    }
    if(objetivo==='jefe' && ['100102','100501','112101'].includes(m.id)){
        valor-=2;
        if(m.id==='100102')condicion='Si el jefe conserva al menos el 80 % de HP, abre con la especial. Usa el combinado más tarde si necesitas quitar una barrera.';
    }
    if(objetivo==='ataque'&&m.id==='100502')valor-=1; // el silencio de la especial compite por los SP
    const ventaja={'poder':'Técnica','tecnica':'Sentido','sentido':'Poder'}[modo.split('-').at(-1)];
    if(ventaja && m.afinidad===ventaja && m.rol==='Atacante')valor+=1;
    return {m,otro,a,valor,condicion};
}
function valorarPareja(a,b,modo,grupo){
    const opciones=[evaluarInicio(a,b,modo,grupo),evaluarInicio(b,a,modo,grupo)].filter(Boolean);
    opciones.sort((x,y)=>y.valor-x.valor || x.m.id.localeCompare(y.m.id));
    return opciones.length?{...opciones[0],alternativa:opciones[1]?.valor??0}:null;
}
function recomendarParejas(grupo,modo){
    // El primer orden es el que ya usa el jugador. Un empate conserva sus plazas.
    let mejor=null;
    for(const indices of [[0,1,2,3],[0,2,1,3],[0,3,2,1]]){
        const parejas=[0,2].map(i=>valorarPareja(grupo[indices[i]],grupo[indices[i+1]],modo,grupo));
        if(parejas.some(p=>!p))continue;
        const total=parejas[0].valor+parejas[1].valor;
        const alternativas=parejas[0].alternativa+parejas[1].alternativa;
        if(!mejor||total>mejor.total||(total===mejor.total&&alternativas>mejor.alternativas))mejor={indices,parejas,total,alternativas};
    }
    return mejor;
}
function aplicarOrdenSugerido(){
    const {parts,q}=splitRoute(),t=teams.find(t=>t.modo===parts[1]);
    const ids=alineacion(t,q.get('grupo')),orden=ordenFormacion(q.get('orden'));
    const mejor=recomendarParejas(orden.map(i=>mage.get(ids[i])),t.modo);
    if(!mejor)return;
    const nuevo=mejor.indices.map(i=>orden[i]+1).join('');
    const mismo=mejor.indices.every((indice,i)=>indice===i);
    const mensaje=mismo?'Tus cuatro magos ya están en el orden recomendado.':'Orden recomendado aplicado a tus cuatro magos.';
    actualizarFormacion({orden:nuevo==='1234'?null:nuevo,consejo:'1'},'#resultado-orden',mensaje);
}
function informeOrden(mejor,modo){
    const primero=mejor.parejas[1].valor>mejor.parejas[0].valor?1:0;
    const filas=mejor.parejas.map(({m,otro,a,condicion},i)=>{
        const efecto=conNivel(a.efecto,1);
        return '<article><small>Plazas '+(i?'3 y 4':'1 y 2')+' · '+esc(a.tipo==='Ataque conjunto'?a.tipo:'Combinado normal')+'</small>'+
            '<h3>'+iconoPareja(m.retrato)+'Inicia '+enlaceAccion(m,modo,a.tipo,m.nombre+' · '+variant(m))+'</h3>'+
            '<p>Con '+esc(otro.nombre+' · '+variant(otro))+'</p><p data-efectos>'+inline(efecto)+'</p><p>'+esc(condicion)+'</p></article>';
    }).join('');
    const destacada=mejor.parejas[primero];
    return '<section class="informe-orden" aria-labelledby="resultado-orden"><h2 tabindex="-1" id="resultado-orden">Orden recomendado</h2>'+
        '<p><strong>Primera opción · '+esc(destacada.m.nombre+' con '+destacada.otro.nombre)+'.</strong> '+esc(criterioModo[objetivoPareja(modo)])+'</p>'+
        '<div class="parejas-elegidas">'+filas+'</div><details><summary>Cómo se elige el orden</summary><p>La guía compara tres emparejamientos y ambos iniciadores por pareja. Valora el efecto a nivel 1, el objetivo del modo, la build del compañero y la especial que se retrasa. Prioriza la mejor suma de las dos parejas. En caso de empate, valora qué ocurre si inicia el otro mago. Si siguen igualadas, conserva tu orden. Es una recomendación táctica provisional.</p>'+
        '<p>Quien inicia gasta 6 SP. Ambos comparten la recarga del combinado y el compañero conserva sus SP para su especial. '+source(reglasCombate,'Reglas de combate')+'</p></details></section>';
}
