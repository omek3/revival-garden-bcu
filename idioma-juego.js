'use strict';

// Solo cambia los nombres que se presentan al lector. Rutas, datos de combate e
// identificadores de los filtros siguen usando los valores del catálogo.
(() => {
    const clave='omek-idioma-nombres';
    const opciones=['es','en'];
    let idioma='en';
    try { idioma=localStorage.getItem(clave)||idioma; } catch {}
    const url=new URL(location.href);
    if(location.protocol==='file:' && opciones.includes(url.searchParams.get('nombres'))){
        idioma=url.searchParams.get('nombres');
        url.searchParams.delete('nombres');
        try {localStorage.setItem(clave,idioma);history.replaceState(history.state,'',url.href);} catch {}
    }
    if(!opciones.includes(idioma))idioma='en';
    const estados={
        'Silencio total':'Total Silence',Silencio:'Silence',Sangrado:'Bleed',Quemadura:'Burn',Veneno:'Poison',
        Electrocución:'Shock',Incapacitación:'Incapacitate',Aturdimiento:'Stun',Congelación:'Freeze',Transformación:'Transformation',
        'Provocación mejorada':'Enhanced Taunt',Provocación:'Taunt',Contraataque:'Counterattack',Barrera:'Barrier',Fortificación:'Fortify',
        Marca:'Mark',Desarme:'Disarm','Bendición protectora':'Blessing of Protection','Defensa total':'Total Defense',
        'Postura defensiva':'Defensive Stance',Protección:'Protection','Cadena mágica':'Magic Chain','Ataque concentrado':'Concentrated Attack',
        'Robo de vida':'Lifesteal',Resurrección:'Resurrection','Ataque adicional':'Additional Attack','Turno adicional':'Extra Turn',
        Corte:'Sever','Luz solar intensa':'Intense Sunlight','Bendición del agua':"Water’s Blessing",
        'Refuerzo de arma':'Weapon Enhancement','Mejora de arma':'Weapon Enhancement','Bloqueo de beneficios':'Buff Block',
        'Bloqueo de curación':'Healing Block','Daño continuo':'Continuous Damage',Inmortalidad:'Immortality',Invulnerabilidad:'Invulnerability',
        'Duración de beneficios':'Buff Duration','Duración de perjuicios':'Debuff Duration','Prolongación de perjuicios':'Extended Debuff Duration',
        'Curación continua':'Continuous Recovery','Limpieza de perjuicios':'Debuff Removal','Retirada de beneficios':'Buff Removal',
        Curación:'HP Recovery','Crítico garantizado':'Guaranteed CRIT','Invocación de clon':'Clone Summon','Reducción de recarga':'Cooldown Reduction',
        'Ganancia de SP':'SP Gain','Pérdida de SP':'SP Loss','Daño infligido':'DMG Dealt','Daño recibido':'DMG Taken','Daño de atributo':'Attribute DMG',
        Movilidad:'Mobility','Curación recibida':'HP Recovery Received',Antimagia:'Anti-Magic',Odio:'Hatred',Mercurio:'Mercury',Llave:'Key',
        Pesadilla:'Nightmare','Llama de Salamandra':"Salamander’s Flame",'Entrenamiento en la playa':'Beach Training',
        'Lanza del dragón marino':"Sea Dragon’s Spear",'Escudo de mercurio':'Mercury Shield','Error de cálculo':'Miscalculation',
        'Dignidad del Rey Mago':"Wizard King’s Dignity",Desesperación:'Despair','Tarta de calabaza':'Pumpkin Pie',
        'Petardos de Halloween':'Halloween Firecrackers','Acumulación temporal':'Time Accumulation','Danza cautivadora':'Captivating Dance',
        'Futura estrella':'Rising Star','Piel de maná':'Mana Skin','Sangre carmesí':'Crimson Blood','Hilo del destino':'Thread of Fate',
        'Bendición del espíritu del viento':'Wind Spirit’s Blessing','Territorio absoluto':'Absolute Territory','Aria de apertura':'Opening Aria',
        'Trampa de reflejo':'Reflection Trap','Conversión mágica':'Conversion Magic','Eliminación de efectos':'Effect Removal',Recarga:'Cooldown',
        'Estados alterados':'Status Ailments',Estados:'Status Ailments',Perjuicios:'Debuffs','Curación instantánea':'Instant Recovery'
    };
    const clavesEstado=new Map(Object.entries(estados).map(([k,v])=>[k.toLocaleLowerCase('es'),v]));
    function estado(s) {
        const directo=clavesEstado.get(s.toLocaleLowerCase('es'));if(directo)return directo;
        const prefijos=[[/^aumento de /i,'Increased '],[/^reducción de /i,'Reduced '],[/^inmunidad (?:a la |a los |al |a )/i,'Immunity to '],[/^bloqueo de /i,'Block ']];
        for(const [patron,prefijo] of prefijos)if(patron.test(s))return prefijo+estado(s.replace(patron,''));
        return s;
    }
    const patron=new RegExp('(?<![\\p{L}\\p{N}_])(?:'+Object.keys(nombresJuegoES)
        .sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\p{N}_])','gu');
    const originales=new WeakMap(),atributos=new WeakMap();
    function texto(n) {
        const padre=n.parentElement;
        if(!padre||padre.closest('script,style,[data-nombres],.mage-picker')||!n.data.trim())return;
        const anterior=originales.get(n);
        const base=anterior&&n.data===anterior.salida?anterior.base:n.data;
        let salida=base;
        if(idioma==='es')salida=padre.dataset.talentoEs || base.replace(patron,t=>nombresJuegoES[t]);
        else if(padre.dataset.nombreEstado && padre.lastChild===n)salida=estado(padre.dataset.nombreEstado);
        if(salida!==n.data)n.data=salida;
        if(base!==salida||anterior)originales.set(n,{base,salida});
    }
    function etiquetas(el) {
        if(!el.hasAttribute('aria-label'))return;
        const actual=el.getAttribute('aria-label'),prev=atributos.get(el);
        const base=prev&&actual===prev.salida?prev.base:actual;
        const salida=idioma==='es'?base.replace(patron,t=>nombresJuegoES[t]):base;
        if(salida!==actual)el.setAttribute('aria-label',salida);
        if(base!==salida||prev)atributos.set(el,{base,salida});
    }
    function actualizar(el) {
        if(el.nodeType===Node.TEXT_NODE){texto(el);return;}
        if(el.nodeType!==Node.ELEMENT_NODE||el.closest('script,style,.mage-picker,[data-nombres]'))return;
        etiquetas(el);el.querySelectorAll('[aria-label]').forEach(etiquetas);
        const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
        while(walk.nextNode())texto(walk.currentNode);
    }
    function pintar() {
        const btn=document.querySelector('[data-nombres]');
        btn.textContent='Nombres · '+idioma.toUpperCase();
        btn.setAttribute('aria-label','Nombres del juego en '+(idioma==='en'?'inglés. Cambiar a español':'español. Cambiar a inglés'));
        btn.title='Cambiar los nombres del juego. Las traducciones al español son de la guía.';
        actualizar(document.querySelector('main'));
        const ayuda=document.querySelector('#ayuda-estado');if(ayuda)actualizar(ayuda);
    }
    pintar();
    new MutationObserver(cambios=>{
        for(const c of cambios)for(const el of c.addedNodes)actualizar(el);
    }).observe(document.body,{childList:true,subtree:true});
    document.addEventListener('click',e=>{
        if(e.target.closest('[data-nombres]')){
            idioma=idioma==='en'?'es':'en';
            try {localStorage.setItem(clave,idioma);} catch {}
            pintar();return;
        }
        const link=e.target.closest('a[href]');
        if(link&&location.protocol==='file:'){
            const dest=new URL(link.href);
            if(dest.protocol==='file:'&&dest.pathname!==location.pathname&&/\/(catalogo|index)\.html$/.test(dest.pathname)){
                dest.searchParams.set('nombres',idioma);link.href=dest.href;
            }
        }
    },true);
})();
