'use strict';

// Nombres de Hideout, traducción editorial y efecto de la primera activación.
const talentosClan = {
    atk: ['Increased ATK','Aumento de ATK','ATK +7 %.'],
    matk: ['Increased MATK','Aumento de MATK','MATK +7 %.'],
    dano: ['Sharp Mind','Mente aguda','Daño infligido +5 %.'],
    jefe: ['Ferocity','Ferocidad','Daño infligido +10 % al atacar a un jefe.'],
    crit: ['Increased CRIT DMG','Aumento de daño crítico','Daño crítico +10 %.'],
    def: ['Increased DEF','Aumento de DEF','DEF +20 %.'],
    hp: ['Increased Max HP','Aumento de HP máximos','HP máximos +5 %.'],
    rescrit: ['Increased CRIT RES','Aumento de resistencia al crítico','Resistencia al crítico +10 %.'],
    guardia: ['Guardian','Guardián','Al recibir un ataque de un jefe, otorga Fortificación del 10 %.'],
    res: ['Increased DMG RES','Aumento de resistencia al daño','Resistencia al daño +10 %.'],
    recarga: ["Mage's Blessing",'Bendición del mago','Al empezar tu turno, hay un 20 % de probabilidad de reducir un turno la recarga de la habilidad 2.'],
    sp: ['Swiftness','Presteza','Si empiezas tu turno con menos de 2 SP, ganas 1 SP.'],
    pen: ['Increased ACC and PEN','Aumento de precisión y penetración','ACC +5 % y PEN +5 %.']
};

// Cada entrada corresponde al ID de la variante, incluida su prioridad inicial de inversión.
const prioridadesTalento = {
    103301:['atk','recarga','Volver a usar la habilidad 2 permite dar ATK y velocidad al aliado que debe abrir el ataque.'],
    105001:['atk','crit','La habilidad 2 de Jack aumenta su probabilidad de crítico. Invertir en daño crítico aprovecha esa ventana.'],
    120801:['matk','recarga','Sally potencia el MATK y la probabilidad de crítico de un aliado con la habilidad 2. Cuanto antes vuelva, antes podrá potenciarlo otra vez.'],
    116101:['matk','recarga','La habilidad 2 de Rill reduce la DEF de todos los enemigos. Acelerar su regreso ayuda a preparar otra ronda de ataques.'],
    107101:['matk','recarga','Repetir la habilidad 2 de Nozel permite renovar la reducción de ataque total y el Veneno.'],
    112101:['matk','matk','La habilidad 2 aplica Quemadura y prepara la especial contra enemigos con daño continuo. MATK refuerza el golpe directo.'],
    123401:['atk','def','La provocación de Mars atrae ataques hacia él. Sube DEF antes de invertir en su daño.'],
    123601:['matk','recarga','La habilidad 2 de Lotus prolonga los perjuicios del objetivo. Acortar su recarga facilita mantenerlos durante otra rotación.'],
    120601:['matk','matk','La barrera de grupo de Rades toma su valor del MATK del propio Rades. Esa estadística protege a los cuatro magos.'],
    112201:['matk','matk','Leopold roba vida al atacar y su habilidad 2 potencia el MATK según sus HP actuales. Conviene mantenerlo sano para el siguiente golpe.'],
    109101:['atk','recarga','La habilidad 2 de Charlotte reduce la DEF del grupo rival y puede aplicar Marca. Repetirla abre otra oportunidad para tu atacante.'],
    101004:['atk','atk','Los ataques adicionales de Gauche usan ATK y MATK. Su ATK base es mayor y aprovecha mejor el aumento porcentual con la build inicial.'],
    128102:['matk','matk','La habilidad 2 de Lily calcula con MATK tanto la cura de grupo como la barrera.'],
    100101:['atk','def','La especial de Asta le da Postura defensiva y puede provocar. Prioriza que aguante los ataques que recibe después.'],
    100201:['matk','matk','Las barreras de Noelle escalan con MATK, tanto la individual de la habilidad 2 como la grupal de la especial.'],
    100401:['atk','dano','Luck combina golpes directos con Electrocución. El bono de daño ayuda a sus golpes aunque cambies el reparto de ATK y MATK.'],
    100601:['matk','recarga','La habilidad 2 de Magna aturde a un objetivo con Quemadura. Reserva ese control para enemigos que puedan sufrirlo.'],
    103201:['matk','matk','La cura individual de la habilidad 2 escala con MATK. El aumento de HP también ayuda a la cura adicional de la especial.'],
    103501:['atk','recarga','La habilidad 2 de Alecdora puede aturdir. Una recarga más corta le da más oportunidades de intentarlo contra rivales vulnerables.'],
    103601:['atk','recarga','Shiren reduce la resistencia al daño del objetivo con la habilidad 2. Recuperarla ayuda a preparar el turno del atacante.'],
    107201:['matk','crit','Solid aumenta su propio daño crítico. El talento de daño crítico interesa especialmente si el equipo también le aporta probabilidad de crítico.'],
    107301:['matk','recarga','La habilidad 2 de Nebra reduce DEF y puede transformar a un enemigo. Volver a usarla conserva su utilidad incluso cuando falla el control.'],
    100901:['matk','recarga','La habilidad 2 de Finral aumenta el ATK del grupo. Acortar su recarga favorece a los atacantes que dependen de ese refuerzo.'],
    100701:['matk','matk','La cura de la habilidad 2 de Charmy escala con MATK y puede dar SP al aliado. Prioriza la potencia de esa cura.'],
    100801:['matk','recarga','La habilidad 2 de Vanessa ofrece DEF al grupo y puede limpiar daño continuo. Recuperarla antes da otra oportunidad de limpiar.'],
    132101:['matk','matk','Theresa cura con MATK. Su habilidad 1 también cura al grupo si el objetivo ya sufre daño continuo.'],
    101201:['matk','recarga','La habilidad 2 de Gordon puede aplicar Veneno. Más usos significan más intentos contra objetivos vulnerables al efecto.'],
    103101:['atk','recarga','La habilidad 2 de Klaus protege a un aliado con resistencia al daño. Repetirla ayuda a sostener a quien recibe los golpes.'],
    105101:['matk','def','Sekke provoca con la habilidad 2 y puede aumentar su propia DEF. Prioriza aguantar mientras el enemigo lo tiene como objetivo.'],
    105201:['matk','crit','Cuando el objetivo baja del 30 % de HP, la habilidad 2 de Salim garantiza el crítico. El daño crítico mejora ese remate.'],
    105301:['atk','recarga','La habilidad 2 de Revchi puede reducir ATK y aplicar Sangrado. Acortar su recarga permite volver a intentarlo.'],
    120701:['matk','recarga','La habilidad 2 de Catherine puede impedir que el rival reciba beneficios. Repetirla interesa especialmente contra equipos de apoyo.'],
    121001:['matk','matk','La habilidad 2 de Geork ataca con más penetración. MATK refuerza su estadística ofensiva más alta.'],
    136201:['atk','recarga','Marx aumenta la probabilidad de crítico del grupo con su habilidad 2. Recuperarla pronto beneficia al atacante principal.'],
    134101:['atk','hp','La barrera de Baro se calcula a partir de sus HP máximos. Invertir en HP mejora su protección desde el primer uso.'],
    134201:['matk','recarga','La habilidad 2 de Neige puede incapacitar. Recuperarla antes permite volver a preparar el objetivo para el atacante.'],
    100102:['atk','atk','El ataque adicional de Asta Academy usa ATK. Con un beneficio activo puedes aprovecharlo desde su primer ataque.'],
    100502:['atk','recarga','Acortar la recarga de la habilidad 2 permite repetir antes la retirada de beneficios y recuperar SP.'],
    103202:['matk','matk','Flower Garden cura al grupo en proporción al MATK de Mimosa. Más MATK mejora cada cura, también en Arena.'],
    100501:['atk','atk','Yami capitán puede aplicar Sangrado y su habilidad 2 golpea más fuerte al objetivo que lo sufre. ATK favorece el golpe directo.'],
    109201:['atk','def','Sol puede provocar y reducir el ATK con la habilidad 2. La DEF le ayuda a resistir el siguiente ataque.']
};

function nombreTalento(key){
    const [en,es]=talentosClan[key];
    return '<strong data-talento-es="'+esc(es)+'">'+esc(en)+'</strong>';
}
function seleccionTalentos(m,contexto){
    const [stat,primero,motivo]=prioridadesTalento[m.id];
    const ofensivo=m.rol==='Atacante', jefe=contexto==='jefe', arena=contexto==='arena';
    const golpe=primero==='crit'||m.id==='100501'?'crit':'dano';
    const ataque=[stat,jefe && ofensivo?'jefe':golpe];
    const defensa=['def',primero==='hp'?'hp':jefe&&m.rol==='Defensor'?'guardia':arena?'rescrit':'hp'];
    const apoyo=['100501','100502'].includes(m.id)?['pen','recarga']:primero==='sp'?['sp','recarga']:ofensivo && primero!=='recarga'?['pen','res']:['recarga','res'];
    if(jefe && ofensivo && primero===golpe)return {primero:'jefe',motivo:'El bono se activa en cada golpe directo contra el jefe y se aprovecha desde el primer turno.',ramas:[ataque,defensa,apoyo]};
    return {primero,motivo,ramas:[ataque,defensa,apoyo]};
}
const modosDeTalento={arena:'arena-ataque',pve:'historia',jefe:'jefes-historia'};
function enfoqueFicha(mode){
    const valor=splitRoute().q.get('enfoque');
    return ['pvp','pve'].includes(valor)?valor:mode.id.startsWith('arena-')?'pvp':'pve';
}
// Valores de las nueve piedras centrales mostradas por el clan en Undead.
const piedrasCentrales=[
    [
        ['atk_01','All ATK +10 %','Mejora ATK y MATK. Es la opción estable para golpes, curas y barreras que escalan con esos atributos.'],
        ['atk_02','CRIT DMG +12 %','Solo mejora los críticos. Compárala con All ATK si haces críticos frecuentes, especialmente si ya acumulas mucho ataque.'],
        ['atk_03','ACC +10 %','Reduce la posibilidad de que el rival bloquee tus golpes. Úsala si bloquea a menudo. La mejora de aplicación de perjuicios está sin verificar.']
    ],[
        ['def_01','DEF +20 %','Mitiga los golpes que tienen en cuenta la DEF. Pierde valor contra enemigos que la ignoran.'],
        ['def_02','Endurance +10 %','Ayuda frente a PEN mientras no alcances el límite de mitigación. Compara el daño recibido contra el rival concreto.'],
        ['def_03','DMG RES +10 %','Favorece el bloqueo frente a la ACC rival. Puede ayudar a activar Adventure 3/3. El daño evitado depende de si bloqueas.']
    ],[
        ['asi_01','SPD +3','Suma tres puntos de velocidad. Úsala si adelanta un turno importante sin romper el orden del equipo.'],
        ['asi_02','CRIT RES +15 %','Reduce la probabilidad de recibir críticos. Compensa frente a ráfagas críticas si el rival deja de hacer críticos con frecuencia.'],
        ['asi_03','Max HP +15 %','Aumenta la vida máxima. También mejora las barreras que escalan con HP y la cura de Hope 3/3.']
    ]
];
function tarjetaPiedra(p,razon){
    const [archivo,valor,efecto]=p;
    return '<button type="button" class="piedra"'+ayudaGuia(valor,efecto+' Ocupa la ranura central de esta rama.')+'>'+iconoGuia(archivo+'.webp')+'<span><b>Piedra · '+valor+'</b><br>'+esc(razon)+'</span></button>';
}
function listaPiedras(rama,excepto){
    return piedrasCentrales[rama].filter((_,i)=>i!==excepto).map(([archivo,valor,efecto])=>'<div class="otra-piedra">'+iconoGuia(archivo+'.webp')+'<div><b>'+valor+'</b><br>'+efecto+'</div></div>').join('');
}
function piedrasPerfil(m,contexto){
    const arena=contexto==='arena',golpe=m.rol==='Atacante',cura=m.rol==='Sanador';
    const barrera=['120601','100201'].includes(m.id),vida=m.id==='134101',mars=m.id==='123401';
    const velocidad=!['100101','103101','105101','109201'].includes(m.id)&&!vida&&!cura&&(arena||['Apoyo','Debilitador'].includes(m.rol));
    const ataque=cura?'Refuerza las curas que escalan con MATK.':barrera?'Aumenta el MATK que determina la barrera.':golpe?(['100501','105001','105201'].includes(m.id)?'Daño estable. Compara CRIT DMG en tus turnos con alta probabilidad de crítico.':'Potencia los golpes aunque no sean críticos.'):'Prioridad baja si tu función principal es proteger o controlar.';
    const defensa=mars?'Para aguantar la Provocación. Prueba DMG RES si usas Adventure y consigues más bloqueos.':contexto==='jefe'?'Para resistir al jefe si sus golpes se reducen con DEF.':arena?'Para sobrevivir a la apertura sin depender del bloqueo.':'Para reducir el desgaste entre oleadas.';
    const apoyo=velocidad?(golpe?'Para atacar a tiempo. Si el orden no cambia, usa Max HP.':mars?'Para controlar antes. Si ya llegas a tiempo, usa Max HP.':'Para preparar el turno del atacante. Si ya lo haces, usa Max HP.'):vida?'Refuerza también la barrera de Baro.':cura?'Mejora la supervivencia y la cura de Hope (Esperanza) 3/3. Prueba SPD si llegas tarde.':'Para sobrevivir. Prueba SPD si permite adelantar un turno decisivo.';
    return [[0,ataque],[0,defensa],[velocidad?0:2,apoyo]].map(([indice,razon],rama)=>
        tarjetaPiedra(piedrasCentrales[rama][indice],razon)+'<details class="otras-piedras"><summary>Ver las otras dos piedras</summary>'+listaPiedras(rama,indice)+'</details>');
}
function talentosPerfil(m,mode){
    const guia='https://www.hideoutgacha.com/games/black-clover-m/';
    if(!prioridadesTalento[m.id]){
        const condicional={
            100306:'Si vas a usar su ataque unido con Asta y el árbol incluye Swiftness, considera ese talento para recuperar SP cuando Yuno empiece el turno con menos de 2.',
            120504:'Si piensas usar la especial de Heath para controlar al rival y ves Swiftness en su árbol, puede ayudarte a recuperar SP. Comprueba antes que el enemigo admite Congelación.',
            120901:'Si Valtos cae antes de apoyar al equipo y ves Increased Max HP en su árbol, los HP adicionales son una primera inversión defensiva. Falta confirmar qué habilidad conviene acelerar.'
        };
        return sectionTitle('Talentos')+'<p><strong>Sin verificar para '+esc(name(m))+' '+esc(m.rareza)+'.</strong> El catálogo de Undead carece de un árbol identificable para esta variante.</p>'+
            '<details><summary>Consultar las nueve piedras sin recomendación de variante</summary>'+['Ataque','Defensa','Apoyo'].map((n,i)=>'<h3>'+n+'</h3>'+listaPiedras(i)).join('')+'</details><p>'+esc(condicional[m.id]||'Comprueba los talentos disponibles en su ficha del juego.')+'</p><p>En Arena y PvE, reserva las piedras y las semillas hasta confirmar el efecto en el juego.</p>'+
            source(guia+'mages','Catálogo de Undead')+' · '+source(m.fuente_rol,'Evidencia de la variante');
    }
    const opciones=[['arena','Arena'],['pve','Historia y oleadas'],['jefe','Jefes PvE']];
    const piedrasModo=enfoqueFicha(mode);
    const contexto=piedrasModo==='pvp'?'arena':mode.id.includes('jefe')?'jefe':'pve';
    const {primero,motivo,ramas}=seleccionTalentos(m,contexto);
    const explicacion=contexto==='jefe'?(m.rol==='Atacante'?'Mantén el segundo talento de ataque contra jefes si el daño a un solo objetivo decide el combate.':primero==='hp'?'Conserva HP para mantener la barrera de Baro.':m.rol==='Defensor'?'La Fortificación se activa cuando el jefe ataca a este mago. Si nunca lo golpea, usa HP.':'Usa HP para aguantar el combate. Prueba Guardian si el jefe golpea a este mago con frecuencia.'):
        contexto==='arena'?(primero==='hp'?'Conserva HP para reforzar la barrera frente al primer ataque.':'La resistencia al crítico protege frente a rivales que abren con golpes críticos.'):
        'Los HP adicionales ayudan a llegar a la siguiente oleada. Si el tramo difícil es el jefe final, consulta el ajuste para jefes.';
    const piedras=piedrasPerfil(m,contexto);
    const bloques=ramas.map((par,i)=>'<section><h3>'+['Ataque','Defensa','Apoyo'][i]+'</h3>'+piedras[i]+'<div class="rotulo-nodos">Nodos activos</div><dl>'+par.map(k=>'<dt>'+nombreTalento(k)+'</dt><dd>'+esc(talentosClan[k][2])+'</dd>').join('')+'</dl></section>').join('');
    return '<div class="sectiontitle"><h2>Talentos recomendados</h2>'+select('talentos','Combate',opciones,contexto)+'</div>'+
        '<p class="talento-prioridad">Activa primero '+nombreTalento(primero)+'. '+esc(motivo)+'</p><div class="talento-ramas">'+bloques+'</div>'+
        '<p><b>'+esc(opciones.find(([id])=>id===contexto)[1])+'</b> · '+explicacion+'</p>'+
        (m.rol==='Sanador'?'<p>Para curar, invierte primero en MATK y después en defensa o apoyo. El segundo talento de ataque solo interesa para los golpes que infligen daño.</p>':'')+
        (m.id==='123601'?'<p>Si An Insight into Hardships te impide usar la habilidad 2, cambia su reducción de recarga por Swiftness cuando empieces turnos con menos de 2 SP.</p>':'')+
        '<details><summary>Cómo elegir, conseguir y mejorar piedras</summary><p>Elige una piedra central por rama. Los nueve valores corresponden a las piedras de las capturas de Undead aportadas por el clan. Comprueba el valor si tienes otra calidad. Los dos nodos activos se eligen aparte.</p><p>Las recomendaciones suponen que desconoces las estadísticas del rival. Para decidir entre All ATK y CRIT DMG, compara el daño medio con el mismo enemigo y los mismos beneficios. Para SPD, comprueba si esos tres puntos cambian el orden de actuación.</p><p>Busca piedras normales desde el piso 7, raras desde el 14 y legendarias en el 15. Cinco normales del mismo tipo y 30.000 Yul dan una rara. Cinco raras y 50.000 Yul dan una legendaria. Reserva las brillantes para cuando te interese recolocar nodos.</p>'+source(guia+'database/items','Piedras')+' · '+source(guia+'stage-guide','Pisos')+' · '+source(guia+'hideout-guide','Combinación')+'</details>'+
        '<details><summary>Desbloqueo y criterio de la guía</summary><p>El árbol se abre al llegar a UR. Puedes activar dos talentos por rama. Desbloquear los seis de una rama abre su ranura de piedra tallada.</p><p>Los efectos proceden de la ficha de esta variante. La selección por combate es una recomendación editorial basada en su kit. '+source(guia+'damage-calculator','Límite de talentos activos')+'</p></details>'+
        '<p class="caption">Revisión del 7 dic 2026 · '+source(m.ficha.fuente+'#talents','Árbol de esta variante en Hideout')+'</p>';
}
