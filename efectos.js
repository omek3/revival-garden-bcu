'use strict';

// Los estados y sus iconos se resuelven por término completo. Los tiempos se leen
// de la aplicación que se está mostrando, después de elegir el nivel.
const ayudasEfecto=(()=>{
    const diccionario=new Map(estadosCombate.map(([,nombre,desc])=>[nombre,desc]));
    const reglas=[];
    function agregar(patron,nombre,icono,descripcion,tipo='estado'){
        reglas.push({patron,nombre,icono,descripcion:descripcion||diccionario.get(nombre),tipo});
    }
    agregar('silencio total','Silencio total','total-silence');
    agregar('silencio','Silencio','silence');
    agregar('sangrado|sangrando','Sangrado','bleed');
    agregar('quemadura|quemad[oa]s?','Quemadura','burn');
    agregar('veneno','Veneno','poison');
    agregar('electrocución','Electrocución','shock');
    agregar('incapacitación','Incapacitación','incap');
    agregar('aturdimiento|aturdid[oa]s?','Aturdimiento','stun');
    agregar('congelación|congelad[oa]s?','Congelación','freeze');
    agregar('transformación','Transformación','transform');
    agregar('provocación mejorada','Provocación mejorada',null,'Obliga al objetivo a dirigir sus ataques hacia quien lo provoca. La diferencia exacta con la provocación normal sigue sin verificar.');
    agregar('provocación','Provocación','taunt');
    agregar('contraataques?','Contraataque','counter');
    agregar('barrera','Barrera','barrier');
    agregar('fortificación','Fortificación','fortify');
    agregar('marca','Marca','mark');
    agregar('desarme','Desarme','disarm');
    agregar('bendición protectora','Bendición protectora','blessing');
    agregar('defensa total','Defensa total','totaldef','En Black Clover M activaba la reducción de daño frente a cada ataque recibido. Esta regla exacta sigue sin verificar en Undead.');
    agregar('postura defensiva','Postura defensiva','stance');
    agregar('protección','Protección','protect','En Black Clover M impedía que el rival eligiera al portador como objetivo, aunque los ataques de área podían alcanzarlo. Falta confirmar esa regla en Undead.');
    agregar('cadena mágica','Cadena mágica','chain');
    agregar('ataque concentrado','Ataque concentrado','focus','En Black Clover M, los golpes recibidos por el objetivo afectado eran críticos. Falta confirmar esta regla en Undead.');
    agregar('robo de vida','Robo de vida','lifesteal');
    agregar('resurrección|resucita','Resurrección','revive',null,'acción');
    agregar('ataque adicional|golpe adicional','Ataque adicional','extra',null,'acción');
    agregar('turno extra|turno adicional','Turno adicional','turn',null,'acción');
    agregar('corte','Corte',null);
    agregar('luz solar intensa','Luz solar intensa','sun','Estado especial del mago. Comprueba las habilidades que se activan cuando está presente.');
    agregar('bendición del agua','Bendición del agua','water','Beneficio que interactúa con las habilidades que mencionan la Bendición del agua.');
    agregar('mejora de arma|refuerzo de arma','Refuerzo de arma',null,'Potencia el ataque del portador. La ficha indica el nivel aplicado.');
    agregar('bloqueo de beneficios','Bloqueo de beneficios',null);
    agregar('bloqueo de curación(?: instantánea)?','Bloqueo de curación',null);
    agregar('daño continuo','Daño continuo',null);
    const inmunes='estados alterados|estados|perjuicios|daño continuo|aturdimiento|provocación|congelación|veneno|sangrado|quemadura|silencio(?: total)?|curación(?: instantánea)?';
    agregar('inmunidad (?:a |al |a la )(?:'+inmunes+')','Inmunidad',null,'Impide que el objetivo reciba el efecto indicado mientras esté protegido.');
    agregar('inmortalidad','Inmortalidad',null,'Permite seguir en combate al recibir un golpe que normalmente derrotaría al objetivo.');
    agregar('invulnerabilidad','Invulnerabilidad',null,'Protege al objetivo del daño mientras está activa.');
    agregar('bloqueo de (?:inmortalidad|barrera|invulnerabilidad|resurrección)','Bloqueo',null,'Impide que se active el efecto indicado mientras dure el bloqueo.');
    agregar('duración de (?:los )?beneficios','Duración de beneficios','extend-up','Modifica el tiempo restante de los beneficios ya presentes.','ajuste');
    agregar('duración de (?:los )?(perjuicios|estados alterados)','Duración de perjuicios','extend-down','Modifica el tiempo restante de los estados ya presentes.','ajuste');
    agregar('curación continua','Curación continua','heal','Recupera HP de forma periódica durante el tiempo indicado.');
    agregar('(?:limpieza de|elimina de sí mismo|retira|retirar|elimina|eliminar) (?:los |todos los |un |\\d+ )?(?:perjuicios?|estados alterados)','Limpieza de perjuicios','cleanse','Elimina del afectado los efectos negativos que se indican.','acción');
    agregar('(?:retirada de|elimina|eliminar|retirar|retira|quita) (?:los |todos los |un |\\d+ )?beneficios?','Retirada de beneficios','dispel','Elimina del objetivo los efectos positivos que indica la acción.','acción');
    agregar('recupera HP|como curación','Curación','heal','Restaura la vida del objetivo según la cantidad o el escalado publicados.','acción');
    agregar('crítico garantizado','Crítico garantizado',null,'El golpe es crítico si se cumple la condición indicada.','acción');
    agregar('invocar clon','Invocación de clon',null,'Crea el clon que describe la habilidad.');
    agregar('recarga de habilidades\\s*[−–-]\\d+ turnos?','Reducción de recarga',null,'Acorta la espera hasta el siguiente uso de la habilidad.','acción');
    const stats=[
        ['penetración de (?:la )?DEF|DEF PEN','DEF PEN','defpen',null],
        ['ataque total(?: \\(All ATK\\))?|All ATK','All ATK','allatk-up','allatk-down','Modifica el ataque físico y el mágico.'],
        ['resistencia al daño|DMG RES','DMG RES','res-up','res-down'],
        ['resistencia al crítico|CRIT RES','CRIT RES',null,null],
        ['probabilidad (?:de )?crític[oa]|CRIT Rate','CRIT Rate','crit-up',null],
        ['daño crítico|CRIT DMG','CRIT DMG','critd-up',null],
        ['daño (?:de atributo|del atributo)(?: infligido)?','Daño de atributo','attr-up',null,'Modifica el daño relacionado con la ventaja o desventaja de atributo.'],
        ['daño (?:infligido|causado)','Daño infligido','dmg-up',null],
        ['daño recibido','Daño recibido',null,null],
        ['curación recibida','Curación recibida',null,null],
        ['curación','Curación','heal','heal-down','Modifica la cantidad de HP que se recupera.'],
        ['velocidad|SPD','SPD','spd-up','spd-down'],
        ['movilidad','Movilidad','mob-up','mob-down'],
        ['penetración|PEN','PEN','pen-up','pen-down'],
        ['aguante|Endurance','Endurance','endur-up','endur-down'],
        ['precisión|ACC','ACC','acc-up',null],
        ['HP máximos|HP','HP',null,null],['MATK','MATK','matk-up','matk-down'],
        ['ATK','ATK','atk-up','atk-down'],['DEF','DEF','def-up','def-down']
    ];
    const impacto={
        SPD:['La barra de movilidad se llena más deprisa. El mago llega antes a su siguiente turno.','La barra de movilidad se llena más despacio. El objetivo tarda más en volver a actuar.'],
        Movilidad:['Adelanta la barra de turno del objetivo en la cantidad indicada.','Hace retroceder la barra de turno del objetivo en la cantidad indicada.'],
        ATK:['Aumenta el ataque físico y potencia las acciones que escalan con ATK.','Reduce el ataque físico y debilita las acciones que escalan con ATK.'],
        MATK:['Aumenta el ataque mágico. Puede potenciar tanto el daño como las curas que escalen con MATK.','Reduce el ataque mágico. Puede debilitar tanto el daño como las curas que escalen con MATK.'],
        DEF:['La defensa del objetivo aumenta y mitiga más daño.','La defensa del objetivo baja y los golpes que dependen de ella le hacen más daño.'],
        'CRIT Rate':['Aumenta la probabilidad de que un golpe sea crítico.','Reduce la probabilidad de que un golpe sea crítico.'],
        'CRIT DMG':['Los golpes críticos infligen más daño.','Los golpes críticos infligen menos daño.'],
        'Daño infligido':['El portador inflige más daño cuando se cumplen las condiciones indicadas.','El portador inflige menos daño cuando se cumplen las condiciones indicadas.'],
        'Daño recibido':['El objetivo sufre más daño al recibir ataques.','El objetivo sufre menos daño al recibir ataques.'],
        'DMG RES':['Aumenta la probabilidad de que el objetivo mitigue un golpe.','Reduce la probabilidad de que el objetivo mitigue un golpe.'],
        'CRIT RES':['Reduce la probabilidad de que el objetivo reciba un golpe crítico.','Hace al objetivo más vulnerable a recibir un golpe crítico.'],
        'Curación recibida':['El objetivo recupera más HP cuando recibe una cura.','El objetivo recupera menos HP cuando recibe una cura.']
    };
    for(const [patron,nombre,up,down,def] of stats){
        const significado=def||diccionario.get(nombre)||statInfo[nombre];
        const [mas,menos]=impacto[nombre]||[significado,significado];
        for(const [prefijo,titulo,icono,explicacion] of [
            ['(?:aumento|bono) (?:de |del |de la )','Aumento de ',up,mas],
            ['reducción (?:de |del |de la )','Reducción de ',down,menos]
        ])agregar(prefijo+'(?:'+patron+')',titulo+nombre,icono,explicacion);
        // También aparecen efectos escritos como «DEF +20 %» y «aumenta su movilidad».
        agregar('(?:'+patron+')(?=\\s*\\+)','Aumento de '+nombre,up,mas);
        agregar('(?:'+patron+')(?=\\s*[−–-]\\s*\\d)','Reducción de '+nombre,down,menos);
        agregar('(?:aumenta|mejora) (?:su |la |el )(?:'+patron+')','Aumento de '+nombre,up,mas);
        agregar('(?:reduce|disminuye) (?:su |la |el )(?:'+patron+')','Reducción de '+nombre,down,menos);
        if(['DEF PEN','Movilidad','PEN'].includes(nombre))agregar(patron,nombre,nombre==='DEF PEN'?up:null,significado);
    }
    agregar('(?:gana|ganar|conceder|concede|otorga) (?:\\d+|‹[^›]+›) SP|SP\\s*\\+(?:\\d+|‹[^›]+›)','Ganancia de SP','sp-up',diccionario.get('SP'),'acción');
    agregar('pierde (?:\\d+|‹[^›]+›) SP|SP\\s*[−–-](?:\\d+|‹[^›]+›)','Pérdida de SP','sp-down',diccionario.get('SP'),'acción');
    const singulares={
        'Antimagia':'Cambia los efectos de las acciones de Asta. Por ejemplo, su Skill 1 puede conceder SP cuando Antimagia está activa.',
        'Odio':'Sus cargas aumentan el daño de la acción que las cuenta. El kit distingue entre una y cinco cargas.',
        'Tornado':'Aumenta la DEF. Hay habilidades que consumen sus cargas para activar otro efecto.',
        'Mercurio':'El número de cargas determina, entre otras cosas, si el Veneno puede afectar a un enemigo o a todos.',
        'Llave':'Sus cargas aumentan el daño y desbloquean efectos adicionales, como retirar la barrera del objetivo.',
        'Pesadilla':'Una vez aplicada, las acciones que mencionan Pesadilla pueden propagarla a otros enemigos. Su efecto interno completo sigue sin verificar.',
        'Llama de Salamandra':'Reduce el daño recibido un 30 % y, al atacar, convierte el 120 % del MATK propio en curación.',
        'Entrenamiento en la playa':'Activa interacciones entre compañeros. El kit también le atribuye un turno de Inmortalidad al quedar con un 30 % de HP o menos.',
        'Lanza del dragón marino':'Las acciones que cuentan las lanzas propias infligen más daño por cada una.',
        'Escudo de mercurio':'Permite activar efectos que requieren el escudo, como aplicar Veneno al atacar. La cuantía de su protección sigue sin verificar.',
        'Error de cálculo':'Cada carga permite lanzar un ataque adicional contra un enemigo aleatorio con la habilidad correspondiente.',
        'Dignidad del Rey Mago':'Garantiza el crítico de las acciones que indican esta condición.',
        'Desesperación':'Permite bloquear la Inmortalidad antes de golpear con la acción correspondiente.',
        'Tarta de calabaza':'Prepara al objetivo para recibir Petardos de Halloween con las habilidades que lo indiquen.',
        'Petardos de Halloween':'Se aplica mediante la interacción con Tarta de calabaza. El resultado exacto de los petardos sigue sin verificar.',
        'Acumulación temporal':'Aumenta un 10 % el daño de las especiales. Se puede acumular hasta cinco veces.',
        'Danza cautivadora':'Aumenta el aguante y la resistencia al daño un 5 %. Al reunir cinco cargas pueden consumirse para obtener Futura estrella.',
        'Futura estrella':'Aumenta el aguante y la resistencia al daño un 30 %, y el daño infligido un 50 %.',
        'Piel de maná':'Reduce el daño recibido un 30 % y concede inmunidad a estados alterados.',
        'Sangre carmesí':'Al quedar con un 30 % de HP o menos, puede conceder un turno de Inmortalidad al aliado protegido.',
        'Hilo del destino':'Concede un turno de Inmortalidad cuando el aliado protegido queda con un 30 % de HP o menos.',
        'Bendición del espíritu del viento':'Aumenta el daño infligido un 10 %. Admite hasta cinco acumulaciones.',
    };
    for(const [nombre,descripcion] of Object.entries(singulares))agregar(nombre,nombre,null,descripcion);
    for(const nombre of ['Territorio absoluto','Aria de apertura','Trampa de reflejo','Conversión mágica'])
        agregar(nombre,nombre,null,'La ficha de Undead identifica este efecto, pero su funcionamiento detallado sigue sin verificar.');
    const patrones=reglas.map(r=>new RegExp('(?<![\\p{L}\\p{N}_])(?:'+r.patron+')(?![\\p{L}\\p{N}_])','giu'));
    const turno='(?:\\d+|un|dos|tres|cuatro|‹[^›]+›) turnos?';
    const plazo=new RegExp('\\bdurante ('+turno+')','i');
    function aplicacion(texto,inicio,fin,regla){
        const frontera=/(?<!máx)(?<!mín)[.!?;\n]/i;
        const anterior=texto.slice(0,inicio).split(frontera).pop();
        const posterior=texto.slice(fin).split(frontera)[0];
        // Las comas decimales no separan condiciones del efecto que las sigue.
        const antes=anterior.split(/,(?!\d)/).pop().trim();
        // Una lista de estados puede compartir plazo («quemadura, electrocución y sangrado»).
        const despues=posterior.split(/,(?!\d|\s*(?:electrocución|sangrado|quemadura|veneno)\b)|\by (?:aplica|otorga|concede|gana|recibe|obtiene|aumenta|reduce|retira|elimina|ataca|cura|invoca)\b/i)[0];
        const recorte=anterior+texto.slice(inicio,fin)+posterior;
        if(/^(?:\s+(?:otorga|concede|da|aumenta)\s)/i.test(posterior)&&!antes)
            return ['Duración','Esta frase describe lo que activa el estado. Su propia duración no se indica.',recorte];
        if(/(?:retir(?:a|ar)|elimin(?:a|ar)|quita(?:r)?|limpia(?:r)?|disipa(?:r)?|retirada de|limpieza de)(?:\s+(?:un[ao]?|el|la|de|\d+|cargas? de))*\s*$/i.test(antes))
            return ['Aplicación','Se retira al resolverse esta acción.',recorte];
        if(/^(?:si |con |sin |por cada |contra |al (?:atacar|recibir|sufrir|obtener|eliminar|retirar|disipar) )/i.test(antes)&&!/\b(?:aplica[r]?|otorga[r]?|recibe un aumento|inflige|concede[r]?|probabilidad de)\b/i.test(antes)
          ||/(?:sufre|tiene|afectad[oa]s? por|inmune a|con|bajo|sin|carece de|cargas? (?:propias? )?de)\s*$/i.test(antes))
            return ['Condición','Se comprueba si el estado ya está presente. Aquí no se fija su duración.',recorte];
        if(regla.tipo==='ajuste'||/dura(?:n)? (?:un|\d+) turnos? más/i.test(despues)){
            return ['Cambio de duración','Modifica los turnos restantes. '+(recorte.trim()),''];
        }
        const tiempo=plazo.exec(despues);
        if(tiempo)return ['Duración',tiempo[1],recorte];
        const reinicio=texto.slice(fin+posterior.length).match(/^\.\s*Se reinicia ([^.]+)\./i);
        if(reinicio)return ['Reinicio',reinicio[1],recorte];
        if(regla.tipo==='acción')return ['Aplicación','Se resuelve al activarse la acción.',recorte];
        if(/(?:en|durante|para) este (?:golpe|ataque)/i.test(despues))return ['Duración','Este ataque.',recorte];
        return ['Duración','Sin verificar para esta aplicación.',recorte];
    }
    function coincidencias(texto){
        const halladas=[];
        for(const [i,re] of patrones.entries()){
            re.lastIndex=0;
            for(let m;(m=re.exec(texto));)halladas.push({inicio:m.index,fin:m.index+m[0].length,i});
        }
        halladas.sort((a,b)=>a.inicio-b.inicio||b.fin-a.fin||a.i-b.i);
        let fin=0;
        return halladas.filter(h=>{if(h.inicio<fin)return false;fin=h.fin;return true;});
    }
    const datos=new WeakMap();
    function decorar(el){
        const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
        const textos=[];
        while(walker.nextNode()){
            const n=walker.currentNode;
            if(!n.parentElement.closest('a,button,details.effect-notes,summary')&&!(n.parentElement.tagName==='STRONG'&&n.parentElement.parentElement===el&&el.tagName==='P'&&el.closest('.catalogue')))textos.push(n);
        }
        for(const n of textos){
            const texto=n.nodeValue,partes=coincidencias(texto);if(!partes.length)continue;
            const frag=document.createDocumentFragment();let pos=0;
            for(const {inicio,fin,i} of partes){
                frag.append(texto.slice(pos,inicio));
                const regla=reglas[i],term=texto.slice(inicio,fin),btn=document.createElement('button');
                btn.type='button';btn.className='estado-termino';
                const titulo=['Inmunidad','Bloqueo','Duración de efectos'].includes(regla.nombre)||/curación instantánea/i.test(term)?term:regla.nombre;
                // Conserva los verbos, cifras y condiciones de la explicación en español.
                if(regla.tipo==='estado' && !/\d|‹|^(?:aumenta|mejora |reduce |disminuye |resucita|sangrando|quemad[oa]s?\b|congelad[oa]s?\b|aturdid[oa]s?\b)/i.test(term)){
                    btn.dataset.nombreEstado=/^(?:Aumento|Reducción) de /.test(titulo) && !/^(?:aumento|reducción|bono) /i.test(term)?term:titulo;
                }
                datos.set(btn,{titulo,regla,tiempo:aplicacion(texto,inicio,fin,regla)});
                btn.append(icono(regla),term);frag.append(btn);pos=fin;
            }
            frag.append(texto.slice(pos));n.replaceWith(frag);
        }
    }
    function icono(regla){
        if(regla.icono){
            const img=document.createElement('img');img.src='assets/estados/'+regla.icono+'.webp';img.alt='';img.width=18;img.height=18;return img;
        }
        const fallback=document.createElement('span');fallback.className='estado-simbolo';fallback.setAttribute('aria-hidden','true');fallback.textContent='◇';return fallback;
    }
    return {decorar,datos,icono};
})();
