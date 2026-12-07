'use strict';

// Bonos transcritos de las capturas de Undead. El orden por modo es editorial.
const clasesJoyas={
    Atacante:['Convicción','Valor'],Defensor:['Aventura','Honor'],
    Sanador:['Esperanza','Sabiduría'],Apoyo:['Destino','Encanto'],
    Debilitador:['Rencor','Resentimiento']
};
const inglesJoya={'Convicción':'Conviction',Valor:'Courage',Aventura:'Adventure',Honor:'Honor',Esperanza:'Hope','Sabiduría':'Wisdom',Destino:'Destiny',Encanto:'Charm',Rencor:'Grudge',Resentimiento:'Resentment'};
const bonosJoya={
    'Convicción':'Al usar una habilidad, el portador obtiene +20 % de daño crítico antes de atacar. Solo mejora los golpes críticos.',
    Valor:'Al recibir daño, si queda por debajo del 50 % de HP, obtiene una barrera equivalente al 30 % de su ataque total durante dos turnos. Una vez por combate.',
    Esperanza:'Al usar una habilidad, cura al aliado con menor porcentaje de HP. La cura equivale al 15 % de los HP máximos del portador.',
    'Sabiduría':'Al recibir daño, el portador gana un 10 % de recuperación de HP. Se acumula hasta tres veces (+30 %).',
    Destino:'Al usar la especial, el aliado con mayor ataque total inflige un 25 % más de daño durante un turno. No se acumula.',
    Encanto:'Al usar la especial, el aliado con menor porcentaje de HP recibe un 25 % menos de daño durante dos turnos. No se acumula.',
    Honor:'Al atacar a un enemigo con Provocación o Provocación mejorada, reduce un 35 % la curación que recibe durante un turno. No se acumula.',
    Aventura:'Cuando el portador activa DMG RES al recibir un golpe, reduce un 25 % el ataque total del agresor durante un turno. No se acumula. No cuentes con reducir el golpe que lo activa.',
    Rencor:'Al usar la especial, el enemigo con mayor ataque total inflige un 25 % menos de daño durante dos turnos. No se acumula.',
    Resentimiento:'Si el objetivo ya tiene un perjuicio, antes del golpe le aplicas un 25 % más de daño recibido. Duración sin verificar. No presupongas que beneficia al siguiente aliado.'
};
// Página y ranura del dibujo de Arise. Un hueco vacío usa un símbolo de ranura.
const dibujosJoya={
    'Convicción':['38-0','80-1','38-2'],Valor:['130-0','38-1','80-2'],
    Honor:['176-0','176-1','42-2'],Aventura:['172-0','52-1','176-2'],
    Esperanza:['102-0',null,'102-2'],'Sabiduría':['50-0','102-1',null],
    Destino:['106-0','106-1',null],Encanto:[null,null,'106-2'],
    Rencor:['94-0','94-1','178-2'],Resentimiento:['178-0','178-1','94-2']
};
function tituloFamilia(f){return inglesJoya[f]===f?f:inglesJoya[f]+' / '+f;}
function ayudaGuia(titulo,efecto){
    return ' data-guia="'+esc(titulo)+'" data-efecto="'+esc(efecto)+'"';
}
function iconoGuia(archivo){
    return '<img class="icono-guia" src="assets/guias/'+archivo+'" width="44" height="44" alt="">';
}
function piedraGuia(stat,razon){
    const [archivo,familia,efecto]=({
        DEF:['def_01','Defense','Aumenta la defensa. Su utilidad baja si el rival ignora DEF.'],
        HP:['asi_03','Life','Aumenta los HP máximos y ayuda a sobrevivir hasta el siguiente turno.'],
        SPD:['asi_01','Speed','Aumenta la velocidad. Comprueba el orden de actuación del equipo.'],
        ATK:['atk_01','Attack','Busca ataque físico para habilidades que escalan con ATK.'],
        MATK:['atk_01','Attack','Icono de la familia de ataque. Equipa la piedra solo si su descripción incluye ataque mágico.']
    })[stat];
    return '<button type="button" class="piedra"'+ayudaGuia(familia+' · '+stat,efecto+' El valor depende de la piedra. Se coloca en la ranura central de la rama y no tiene bono de conjunto.')+'>'+iconoGuia(archivo+'.webp')+'<span><b>Piedra · '+stat+'</b><br>'+esc(razon)+'</span></button>';
}
function familiaJoya(n){return '<span data-talento-es="'+n+'">'+inglesJoya[n]+'</span>';}

// Excepciones y condiciones de uso ligadas al kit de cada variante.
const criterioJoya={
    100501:'Aprovecha la probabilidad de crítico de la especial de Yami capitán. Valora el daño directo por separado del Sangrado.',
    100502:'Yami Academy necesita sobrevivir hasta aplicar Silencio total. Si ya lo consigue, potencia los críticos de sus golpes.',
    100102:'Asta Academy quiere rematar con su secuencia de ataques. Comprueba que tenga suficiente probabilidad de crítico.',
    105001:'La habilidad 2 de Jack aumenta su probabilidad de crítico y facilita aprovechar el bono.',
    105201:'La habilidad 2 de Salim garantiza el crítico contra objetivos por debajo del 30 % de HP.',
    107201:'Solid ya aumenta su daño crítico. Prioriza acertar críticos antes de seguir acumulando daño crítico.',
    112101:'En Fuegoleon valora los golpes directos por separado de la Quemadura.',
    112201:'Mantén a Leopold con HP altos para aprovechar la habilidad 2. La barrera llega cuando ya ha perdido mucha vida.',
    101004:'Compara los golpes de Gauche con ambos ataques equipados. Sus ataques adicionales aprovechan ATK y MATK.',
    100401:'En Luck cuenta los críticos de los golpes directos. No atribuyas el bono a Electrocución.',
    103501:'Si usas a Alecdora para aturdir otra vez, sobrevivir puede importar más que el daño.',
    121001:'La penetración de Geork y el daño crítico son efectos distintos. Comprueba con qué frecuencia hace crítico la habilidad 2.',
    123401:'La Provocación de Mars atrae golpes y da más ocasiones de activar DMG RES. Conserva DEF y HP si completar el conjunto lo vuelve frágil.',
    120601:'La barrera de Rades escala con MATK. Evita debilitar la protección del grupo por un efecto que exige recibir golpes.',
    134101:'Conserva HP para la barrera de Baro.',
    100101:'La especial de Asta puede provocar. Contra curas frecuentes, aprovecha esa ventana para atacar al rival provocado.',
    103101:'Klaus protege a un aliado con la habilidad 2. Si los golpes van al aliado, el bono por bloqueo de Klaus aporta poco.',
    105101:'Sekke puede provocar con la habilidad 2 y atraer ataques. Conserva DEF para aguantar.',
    109201:'La habilidad 2 de Sol puede provocar y reducir ATK. Comprueba si el rival ya tiene reducción de ataque antes de valorar otro perjuicio.',
    103202:'Mantén viva a Mimosa Academy para resucitar. Con 100.000 HP máximos, la cura adicional equivale a 15.000 HP antes de modificadores. Conserva MATK para sus propias curas.',
    103201:'Los HP de Mimosa de Amanecer Dorado también ayudan a la cura adicional de su especial. Mantén MATK para la habilidad 2.',
    100701:'Charmy puede curar al aliado más herido mientras usa su habilidad 2 para dar SP a otro objetivo.',
    128102:'Conserva MATK para la barrera y la cura grupal de Lily.',
    132101:'Theresa puede aportar una cura individual incluso cuando falta el daño continuo que necesita su cura grupal.',
    100901:'Si Finral abre con la habilidad 2, el bono espera hasta la especial. Coordínala con el turno del atacante.',
    136201:'Marx puede preparar el crítico con la habilidad 2. Reserva la especial para la ronda de mayor daño.',
    100201:'Las barreras de Noelle escalan con MATK. Su especial permite proteger al grupo y activar el accesorio a la vez.',
    120801:'Comprueba que el aliado que Sally potencia con la habilidad 2 sea también quien tiene mayor ataque total.',
    100801:'Si Vanessa necesita limpiar daño continuo con la habilidad 2, retrasa la especial hasta que su bono sea útil.',
    103301:'William puede acelerar al atacante con la habilidad 2. Ajusta el orden para que su especial llegue antes del golpe decisivo.',
    120901:'Selección provisional por rol. Comprueba la rotación de Valtos antes de invertir.',
    123601:'Si Lotus abre con la habilidad 2 para prolongar perjuicios, el bono de la especial tendrá que esperar. Gana valor si puede repetirla.',
    109101:'Charlotte suele preparar Marca y reducción de DEF con la habilidad 2. Aprovecha el objetivo debilitado en los siguientes golpes.',
    116101:'Tras reducir DEF con la habilidad 2 de Rill, vuelve a atacar mientras siga el perjuicio.',
    107101:'Nozel ya reduce el ataque total con la habilidad 2. Valora si aún necesitas proteger al grupo.',
    100601:'Magna puede aprovechar una Quemadura ya aplicada al atacar para aturdir.',
    120701:'Catherine puede impedir beneficios. Si necesitas frenar además al atacante rival, reserva la especial.',
    101201:'El Veneno de Gordon puede preparar el siguiente golpe si permanece activo.',
    107301:'Nebra puede reducir DEF con la habilidad 2. Comprueba que el perjuicio siga activo al atacar.',
    134201:'Si Neige ya impide actuar al rival, la reducción de daño importa cuando termine el control.',
    105301:'Revchi ya puede reducir ATK y aplicar Sangrado con la habilidad 2.',
    103601:'Shiren puede preparar el objetivo con su reducción de resistencia al daño.',
    120504:'Selección provisional por rol. Si Heath mantiene al enemigo congelado, reserva la reducción de daño para cuando vuelva a actuar.'
};
function planJoyas(m,arena){
    const {id,rol}=m;
    let otra=false,uso,cambio;
    switch(rol){
    case 'Atacante':
        otra=arena&&id==='103501';
        uso=otra?'Para jugar al control, busca un segundo turno si sobrevives al primer golpe.':arena?'Para rematar en Arena, comprueba tu crítico frente a la resistencia rival.':'Prioriza daño directo si haces críticos con frecuencia.';
        cambio=otra?'Para jugar al daño si ya sobrevives.':'Si sobrevives al golpe que te deja por debajo de la mitad y la barrera te permite actuar otra vez.';
        break;
    case 'Defensor':
        uso=arena?'Prioriza el bloqueo frente a atacantes que golpean varias veces.':'Úsalo contra jefes que golpeen al defensor y admitan reducción de ataque. Si son inmunes, conserva tus mejores estadísticas.';
        cambio='Contra curas importantes, si puedes atacar mientras el objetivo sigue provocado.';
        break;
    case 'Sanador':
        uso=arena?'Puedes curar desde la primera habilidad, aunque el rival ignore al sanador.':'Ayuda al aliado más herido sin depender de que golpeen al sanador.';
        cambio='En combates largos con daño frecuente al sanador. Prueba si la mejora acumulada recupera más HP efectivos en el grupo.';
        break;
    case 'Apoyo':
        otra=arena&&['100201','100801'].includes(id);
        uso=otra?'Para proteger al aliado herido antes de la siguiente ráfaga.':arena?'Usa la especial antes del atacante con mayor ataque total.':'Coordina la especial con la ventana de daño del atacante principal.';
        cambio=otra?'Si ya sobrevives y el atacante principal recibe el beneficio.':'Si necesitas salvar al aliado con menos vida relativa y puedes lanzar la especial a tiempo.';
        break;
    case 'Debilitador':
        otra=!arena&&id!=='123601';
        uso=otra?'Para daño propio contra objetivos que ya tienen un perjuicio. No cuentes con amplificar el siguiente golpe aliado.':arena?'Usa la especial antes de la ráfaga rival si la amenaza tiene el mayor ataque total.':'Para proteger al grupo de un jefe vulnerable que tenga el mayor ataque total.';
        cambio=otra?'Si el enemigo más peligroso tiene el mayor ataque total y necesitas reducir su daño con la especial.':'Si atacas a objetivos ya debilitados y el daño propio importa más que la protección.';
        break;
    }
    const par=clasesJoyas[rol],primera=par[Number(otra)];
    return {primera,segunda:par[Number(!otra)],uso,cambio};
}
function accesoriosPerfil(m,enfoque){
    const arena=enfoque==='pvp',id=m.id,rol=m.rol;
    const titulo='<h3>Accesorios <small>LR · '+(arena?'Arena':'PvE')+'</small></h3>';
    if(!clasesJoyas[rol])return '<section class="joyas">'+titulo+'<p>Sin verificar. Confirma la clase de esta variante antes de gastar un selector exclusivo.</p></section>';
    const {primera,segunda,uso,cambio}=planJoyas(m,arena);
    const atacante=rol==='Atacante',magico=prioridadesTalento[id]?.[0]==='matk';
    const collar=rol==='Sanador'||['120601','100201'].includes(id)?'MATK %':'DEF %';
    const statsJ=atacante?[magico?'MATK %':'ATK %','CRIT DMG','CRIT Rate']:[collar,'HP %','CRIT RES'];
    const efectos=atacante?['Potencia el daño que escala con este ataque.','Aumenta el daño de los críticos.','Aumenta la probabilidad de crítico.']:['Conserva el atributo que sostiene tu función.','Aumenta la vida máxima.','Reduce la probabilidad de recibir críticos.'];
    const slots=['Collar','Anillo','Pendientes'].map((n,i)=>{
        const archivo=dibujosJoya[primera][i];
        const ayuda=efectos[i]+' Objetivo orientativo. Comprueba las principales disponibles.'+(archivo?'':' Icono genérico de ranura.')+' Bono 3/3 · '+bonosJoya[primera];
        return '<div tabindex="0" role="group" aria-label="'+esc(n+' · '+primera)+'"'+ayudaGuia(n+' · '+tituloFamilia(primera)+' · '+statsJ[i],ayuda)+'>'+iconoGuia(archivo?archivo+'.png':'ranura-'+i+'.svg')+'<div><dt>'+n+'</dt><dd><strong>'+statsJ[i]+'</strong></dd></div></div>';
    }).join('');
    const trio=f=>'<div class="trio-guia" tabindex="0" role="group" aria-label="'+esc(tituloFamilia(f))+'"'+ayudaGuia(tituloFamilia(f)+' · 3/3',bonosJoya[f])+'>'+dibujosJoya[f].map((k,i)=>iconoGuia(k?k+'.png':'ranura-'+i+'.svg')).join('')+'<b>'+familiaJoya(f)+' · 3/3</b></div>';
    const bono=f=>'<b tabindex="0"'+ayudaGuia(tituloFamilia(f)+' · 3/3',bonosJoya[f])+'>'+familiaJoya(f)+' · 3/3</b>';
    return '<section class="joyas" data-modo="'+enfoque+'" data-set-joya="'+primera+'">'+titulo+
        '<p class="joya-elegida">Recomendado · '+bono(primera)+'</p><p>'+bonosJoya[primera]+'</p>'+
        '<p>'+esc(uso)+' '+esc(criterioJoya[id]||'')+'</p><small>Estadísticas objetivo si están disponibles en el set</small><dl>'+slots+'</dl>'+
        '<p>Alternativa · '+bono(segunda)+' · '+esc(cambio)+'</p>'+
        '<details><summary>Comparar bonos y decidir si completar el set</summary>'+
        [primera,segunda].map(f=>trio(f)+'<p>'+bonosJoya[f]+'</p>').join('')+
        '<p>La recomendación supone piezas de calidad similar. Si el efecto rara vez se activa o pierdes una estadística decisiva, mezcla las mejores piezas. Con dos piezas no se activa el bono.</p>'+
        (rol==='Defensor'?'<p>En Arise, el collar y el anillo de Adventure de la página 52 llevan MATK y CRIT DMG. Confirma las opciones en Undead antes de sacrificar DEF o HP.</p>':'')+
        '<p>Bonos de las capturas de Undead del clan. Elección por modo de la guía. Dibujos de Arise o símbolos de ranura cuando falta la imagen. Las estadísticas son objetivos, pendientes de confirmar por pieza.</p>'+
        source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Accesorios y requisitos de clase')+'</details></section>';
}
