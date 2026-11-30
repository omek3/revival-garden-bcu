'use strict';

function candidatos(t,i){
    const titular=t.titulares[i].id;
    return [titular,...t.cambios.filter(c=>c.sale===titular).map(c=>c.entra)];
}
function alineacion(t,valor){
    const base=t.titulares.map(p=>p.id);
    const ids=valor?.split(',');
    return ids?.length===4 && new Set(ids).size===4 && ids.every((id,i)=>candidatos(t,i).includes(id))?ids:base;
}
function ordenFormacion(valor){
    if(!/^[1-4]{4}$/.test(valor)||new Set(valor).size!==4)return [0,1,2,3];
    return Array.from(valor,n=>Number(n)-1);
}
function cabeceraPlaza(grupo,i){
    const opciones=grupo.map((otro,j)=>i===j?'':'<option value="'+j+'">Plaza '+(j+1)+' · '+esc(otro.nombre+' · '+variant(otro))+'</option>').join('');
    return '<div class="cabecera-plaza"><span>Plaza '+(i+1)+'</span><select data-mover="'+i+'" aria-label="'+
        esc('Intercambiar a '+grupo[i].nombre+' de la plaza '+(i+1))+'"><option value="">Intercambiar</option>'+opciones+'</select></div>';
}
function selectorPlaza(t,ids,i){
    const opciones=candidatos(t,i).map(id=>{
        const m=mage.get(id),ocupada=id!==ids[i] && ids.includes(id);
        return '<option value="'+id+'"'+(id===ids[i]?' selected':'')+(ocupada?' disabled':'')+'>'+
            esc(m.nombre+' · '+variant(m)+(ocupada?' · Ya en la formación':''))+'</option>';
    }).join('');
    return '<label class="elegir-plaza"><span>Cambiar mago</span><select data-plaza="'+i+'" aria-label="Cambiar mago · Plaza '+(i+1)+'">'+opciones+'</select></label>';
}
function actualizarFormacion(params,selector,mensaje){
    const abiertos=new Set([...root.querySelectorAll('.swap-slot[open]')].map(d=>d.dataset.titular));
    const parejas=root.querySelector('.guia-pareja').open;
    const url=withQuery(params);
    if(url!==location.hash)navigate(url,false,true);
    root.querySelectorAll('.swap-slot').forEach(d=>d.open=abiertos.has(d.dataset.titular));
    root.querySelector('.guia-pareja').open=parejas;
    const foco=root.querySelector(selector);
    foco.focus({preventScroll:true});
    foco.scrollIntoView({block:selector==='#resultado-orden'?'start':'nearest'});
    root.querySelector('.aviso-equipo').textContent=mensaje;
}
function cambiarPlaza(control,indice,id){
    if(indice===null){
        actualizarFormacion({grupo:null,orden:null,consejo:null},'[data-plaza="0"]','Formación recomendada restaurada.');
        return;
    }
    const {parts,q}=splitRoute(),t=teams.find(t=>t.modo===parts[1]);
    const origen=ordenFormacion(q.get('orden'))[indice];
    const base=t.titulares.map(p=>p.id),ids=alineacion(t,q.get('grupo'));
    if(!candidatos(t,origen).includes(id)||ids.some((otro,j)=>j!==origen&&otro===id))return;
    ids[origen]=id;
    const grupo=ids.some((id,i)=>id!==base[i])?ids.join(','):null;
    const foco=control.hasAttribute('data-alinear')?'.swap-slot[data-titular="'+base[origen]+'"] summary':'[data-plaza="'+indice+'"]';
    actualizarFormacion({grupo,consejo:null},foco,mage.get(id).nombre+' en la plaza '+(indice+1)+'. Parejas y plan de combate actualizados.');
}
function intercambiarPlazas(desde,hasta){
    const {parts,q}=splitRoute(),t=teams.find(t=>t.modo===parts[1]);
    const orden=ordenFormacion(q.get('orden')),ids=alineacion(t,q.get('grupo'));
    if(!orden.includes(desde)||!orden.includes(hasta)||desde===hasta)return;
    const mago=mage.get(ids[orden[desde]]),otro=mage.get(ids[orden[hasta]]);
    [orden[desde],orden[hasta]]=[orden[hasta],orden[desde]];
    const valor=orden.map(i=>i+1).join('');
    actualizarFormacion({orden:valor==='1234'?null:valor,consejo:null},'[data-mover="'+hasta+'"]',
        mago.nombre+' en la plaza '+(hasta+1)+' y '+otro.nombre+' en la plaza '+(desde+1)+'. Parejas y estrategia actualizadas.');
}
function accionPareja(m,otro){
    const acciones=m.ficha?.acciones||[];
    return acciones.find(a=>a.tipo==='Ataque conjunto' && parejaDeAccion(a)?.id===otro.id)||acciones.find(a=>a.tipo==='Combinado');
}
function accesosPareja(grupo){
    return '<div class="atajos-pareja">'+[0,2].map((i,par)=>{
        const a=grupo[i],b=grupo[i+1];
        const conjunto=[accionPareja(a,b),accionPareja(b,a)].some(x=>x?.tipo==='Ataque conjunto');
        return '<button type="button" data-ver-pareja="'+par+'"><small>Plazas '+(i+1)+' y '+(i+2)+'</small><span>'+
            esc(a.nombre+' + '+b.nombre)+'</span><b>'+(conjunto?'Ataque conjunto':'Combinado normal')+' '+icon('arrow')+'</b></button>';
    }).join('')+'</div>';
}
function contextoFormacion(modo){
    const objetivos={
        'arena-ataque':'En ataque manual, elige la amenaza que quieres frenar antes de gastar los SP de tu atacante.',
        'arena-defensa':'En defensa automática, valora qué ocurre si el rival elimina primero a tu atacante o a tu sanador.',
        historia:'Combina una respuesta a las oleadas con daño suficiente para rematar al último enemigo.',
        'jefes-historia':'Concentra el daño en el jefe y comprueba qué perjuicios admite antes de invertir un turno en aplicarlos.',
        bosque:'En los pisos 1–3, prioriza la limpieza de oleadas. Vuelve a comprobar el atributo al pasar al siguiente tramo.',
        patrulla:'Para repetir patrullas, prioriza habilidades en área disponibles al principio de cada oleada.',
        'equipo-avanzado':'Prepara al grupo para sobrevivir al último encuentro y ajusta el atacante a su atributo.',
        memorias:'Revisa el atributo y los objetivos de la página antes de gastar el ticket.',
        ilusiones:'Adapta la protección al ataque más peligroso del piso antes de buscar el remate.',
        'evento-noelle':'Revisa las condiciones de la etapa. Si exige conservar a todos los aliados, anticipa la protección.',
        'jefe-diario':'Comprueba primero los magos bonificados y las inmunidades del jefe de hoy.'
    };
    if(objetivos[modo])return objetivos[modo];
    const [familia,tipo]=modo.split('-');
    const ventaja={poder:'Técnica',tecnica:'Sentido',sentido:'Poder'}[tipo];
    return (familia==='equipo'?'Para superar un piso nuevo, protege al grupo durante el golpe más fuerte. ':
        'Al repetir oleadas, prioriza una limpieza estable. ')+ventaja+' tiene ventaja en este modo.';
}
const jugadaMago={
    123401:'Intenta provocar con la habilidad 1 al rival que amenaza a tu atacante.',
    109201:'Usa la habilidad 2 para intentar provocar al enemigo y reducir su ATK.',
    103101:'Da resistencia al daño con la habilidad 2 al aliado que vaya a recibir el golpe.',
    120601:'Reserva la barrera de la especial para el golpe en área. La habilidad 2 refuerza la DEF del grupo.',
    123601:'Usa la habilidad 2 sobre el enemigo que quieras eliminar para reducir su resistencia al daño.',
    109101:'Baja la DEF con la habilidad 2 antes de atacar. Si se aplica Marca, concentra los golpes en ese objetivo.',
    116101:'Aplica la reducción de DEF de la habilidad 2 antes de que actúen los atacantes.',
    107101:'Reduce el ataque total de los enemigos con la habilidad 2 antes de recibir daño.',
    103601:'Usa la habilidad 2 para reducir la resistencia al daño de toda la oleada.',
    107301:'Baja la DEF del objetivo prioritario con la habilidad 2 y concentra allí el daño.',
    100901:'La habilidad 2 refuerza el ATK del grupo. Usa la especial si adelantar a tus aliados evita una acción enemiga.',
    100801:'Refuerza la DEF del equipo con la habilidad 2 antes del ataque rival.',
    100201:'Usa la habilidad 2 para proteger a un aliado concreto. Ante daño en área, la especial da barrera a todo el grupo.',
    100102:'Abre con la especial mientras el objetivo conserve al menos el 80 % de HP para ganar otro turno.',
    100502:'Usa la habilidad 2 contra varios enemigos. Reserva la especial para silenciar y quitar SP al rival más peligroso si admite control.',
    100501:'Ataca en área con la habilidad 1. Si se aplica Sangrado, la habilidad 2 gana daño contra ese objetivo.',
    112101:'Aplica Quemadura con la habilidad 2. La especial gana daño contra un blanco que sufra daño continuo.',
    112201:'Mantén altos sus HP antes de la habilidad 2 en área. La especial gana daño contra un blanco con Quemadura.',
    103501:'Guarda la especial para una oleada completa. Contra una sola amenaza, la habilidad 2 puede aturdir.',
    101004:'Usa la habilidad 1 contra la oleada. Cuando quede un enemigo, usa la habilidad 2 con un beneficio activo.',
    107201:'Reserva la especial para golpear al grupo. Contra varios enemigos juntos, la habilidad 2 puede silenciar.',
    105001:'Usa la habilidad 2 para ganar penetración y probabilidad crítica antes de concentrar los golpes en un enemigo.',
    100401:'Aplica Electrocución con la habilidad 2. La habilidad 1 añade un golpe contra un objetivo con daño continuo.',
    100701:'Dirige la habilidad 2 al aliado que esté en peligro. La habilidad 1 cura al que tenga menor porcentaje de HP.',
    103202:'Usa la habilidad 2 tras recibir daño en área. Conserva los SP de la especial si prevés que debas resucitar a un aliado.',
    103201:'Cura a un aliado con la habilidad 2. Guarda la especial para cuando necesites recuperar a todo el grupo.',
    128102:'Usa la habilidad 2 antes del siguiente golpe en área para curar al grupo y darle una barrera.'
};
function indicacionTurno(m,grupo,modo){
    const jefe=['jefe-diario','jefes-historia'].includes(modo);
    if(m.id==='103301'||m.id==='120801'){
        const fisico=m.id==='103301';
        const prioridad=fisico?['100102','100501','100502','101004','105001']:['112101','112201','107201'];
        const objetivo=prioridad.map(id=>grupo.find(x=>x.id===id)).find(Boolean);
        if(objetivo)return 'Dirige la habilidad 2 a '+objetivo.nombre+' · '+variant(objetivo)+' antes de su ataque para aumentar '+(fisico?'su ATK y su velocidad.':'su MATK y su probabilidad crítica.');
        return fisico?'Acelera con la habilidad 2 al aliado que necesite actuar primero. El bono de ATK aprovecha más a un atacante físico.':'Usa la especial para aumentar el ataque total del grupo, o la habilidad 2 si un aliado aprovecha MATK y crítico.';
    }
    if(jefe && m.id==='100501')return 'Usa la especial para aprovechar el bono contra jefes. Entre especiales, encadena Sangrado y habilidad 2.';
    if(jefe && m.id==='101004')return 'Ataca al jefe con la habilidad 2 mientras tengas un beneficio activo para añadir otro golpe.';
    return jugadaMago[m.id];
}
function planFormacion(grupo,modo,conInforme=false){
    const fases=[['Preparación',['Apoyo','Debilitador']],['Daño',['Atacante']],['Protección y curación',['Defensor','Sanador']]];
    const plan=fases.map(([titulo,roles])=>{
        const magos=grupo.filter(m=>roles.includes(m.rol));
        return magos.length?'<section class="fase-equipo"><h3>'+titulo+'</h3>'+magos.map(m=>
            '<p><strong>'+esc(m.nombre+' · '+variant(m))+'</strong> '+esc(indicacionTurno(m,grupo,modo))+'</p>').join('')+'</section>':'';
    }).join('');
    const auto=modo==='arena-defensa'?'<p>En defensa, la IA elige habilidades y objetivos. Estas son las funciones que aporta tu alineación.</p>':'';
    const cura=grupo.some(m=>m.rol==='Sanador')?'':'<p class="caption">Juegas sin sanador. Si el daño recibido se acumula entre turnos, recupera una plaza de curación.</p>';
    if(conInforme)return '<div class="plan-activo">'+auto+plan+cura+'</div>';
    const pares=grupo.flatMap((m,i)=>{
        const otro=grupo[i%2===0?i+1:i-1],a=accionPareja(m,otro);
        return a?[{m,otro,a}]:[];
    });
    const consejo=[0,2].map(i=>{
        const opciones=pares.filter(p=>p.m===grupo[i]||p.m===grupo[i+1]);
        const conjuntos=opciones.filter(p=>p.a.tipo==='Ataque conjunto');
        const recomendadas=conjuntos.length?conjuntos:[opciones.find(p=>['100102','100502','109101','123601'].includes(p.m.id))||opciones[0]].filter(Boolean);
        return '<h3>Plazas '+(i+1)+' y '+(i+2)+' · '+(conjuntos.length?'Ataque conjunto':'Combinado normal')+'</h3>'+
            recomendadas.map(({m,otro,a})=>'<p>'+enlaceAccion(m,modo,a.tipo,m.nombre+' · '+variant(m))+' con '+esc(otro.nombre+' · '+variant(otro))+'. '+
            esc((a.tipo==='Ataque conjunto'?usoConjunto:usoCombinado)[m.id])+'</p>').join('');
    }).join('');
    return '<div class="plan-activo">'+auto+plan+cura+'<aside class="turno-clave"><strong>Cuándo usar el combinado</strong>'+consejo+'</aside></div>';
}
