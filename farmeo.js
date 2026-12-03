'use strict';

const mazmorras = window.CLAN.farmeo;
const setsDeMazmorra = [...new Set(Object.values(mazmorras).flatMap(z => Object.keys(z.sets)))].sort();

function rutaFarmeo(modo, set = '', piso = '', filtros) {
    const q = new URLSearchParams();
    if (set) q.set('set', set);
    if (piso) q.set('piso', piso);
    for(const k of ['hasta','min','orden'])if(filtros?.has(k))q.set(k,filtros.get(k));
    return '#farmeo/' + modo + (q.size ? '?' + q : '');
}

function farmeoPieza(p) {
    const candidatos=pisosObjetivo([p.set],filtrosBotin(new URLSearchParams()));
    const mejor=candidatos[0],zona=mazmorras[mejor.modo].atributo;
    const nombre=zona+' '+mejor.piso.n;
    const principal='<a href="'+esc(rutaFarmeo(mejor.modo,p.set))+'" title="Primer piso: '+esc(p.primer_piso)+
        '" aria-label="'+esc(p.objeto+' · recomendado para LR: '+nombre+' · primer piso: '+p.primer_piso)+'">'+nombre+'</a>';
    const alternativa=candidatos.find(c=>c.modo===mejor.modo && c.piso.n===12);
    if(mejor.piso.n!==15 || !alternativa)return principal;
    return principal+' / <a href="'+esc(rutaFarmeo(mejor.modo,p.set,12,new URLSearchParams({hasta:'12'})))+
        '" aria-label="'+esc(p.objeto+' · si aún no puedes con el 15, farmea '+zona+' 12')+'">12</a>';
}

function compararPisos(opciones,enlacePiso){
    const filas=opciones.map(c=>{
        const enlace=enlacePiso(c);
        return '<tr><th scope="row"><a href="'+esc(enlace)+'">'+mazmorras[c.modo].atributo+' '+c.piso.n+'</a> · '+c.grado+'</th>'+
            (c.dudoso?'<td colspan="3">Sin verificar</td>':'<td>'+porcentajeUtil(c)+'</td><td>'+cifraUtil(c.util)+'</td><td><b>'+cifraUtil(c.aprovechable)+'</b></td>')+'</tr>';
    });
    return '<details class="farm-breakdown"><summary>Comparar el rendimiento de todos los pisos</summary>'+
        '<table class="farm-compare"><caption>Estimación por 100 de aguante. El porcentaje indica qué parte del botín de la rareza indicada o superior sirve. El total útil incluye el objetivo.</caption>'+
        '<thead><tr><th scope="col">Piso</th><th scope="col">% útil</th><th scope="col">Objetivo</th><th scope="col">Total útil</th></tr></thead>'+
        '<tbody>'+filas.join('')+'</tbody></table></details>';
}

function repartoPiso(zona,piso,c){
    const grado=c?.grado||piso.rarezas.at(-1);
    const filas=piso.rarezas.slice(piso.rarezas.indexOf(grado)).map(g=>{
        const sets=Object.keys(zona.sets).filter(s=>zona.sets[s].pisos.includes(piso.n) &&
            Object.values(CLAN.setsFarmeo[s].piezas)[0][g] && !(piso.n===13 && zona.sets[s].tipo==='Special'));
        const otros=c?.otros||sets.filter(s=>zona.sets[s].tipo==='Greater');
        const objetivo=c?.buscadas||0;
        const secundarias=sets.filter(s=>otros.includes(s)).reduce((n,s)=>n+(usoEquipo.get(s)?.piezas.size||0),0);
        const total=piso.piezasPorRareza[g],utiles=objetivo+secundarias;
        const desconocidas=total-sets.length*4;
        return '<p><strong>'+g+' · '+utiles+' de '+total+' piezas útiles</strong> (≈ '+cifraBotin(100*utiles/total)+' %). '+
            objetivo+' del objetivo, '+secundarias+' de otras builds y '+(total-utiles)+' fuera del cálculo.'+
            (desconocidas>0?' Entre las descartadas hay '+desconocidas+' que la lista de sets no permite identificar.':'')+'</p>';
    });
    return c?.dudoso?'<p>Confirma en el juego si el especial cae en este piso.</p>':filas.join('');
}

function guiaDePisos(id, q) {
    const b = buildDeRuta(q);
    const plan = b && planDeBuild(b,q);
    const cabecera = '<header class="pagetop farm-title"><h1>Farmeo de equipo</h1><div class="headtools">' + share() +
        '</div></header><p class="intro">Las tres mazmorras de equipo se abren al completar <i>Dangerous Dungeon</i> en el capítulo 2.</p>';
    const panel = b ? panelDeRuta(b,plan,q) : '';
    const fuentes = '<p class="farm-sources">Costes y medias de los 45 pisos revisados el 3 dic 2026. ' +
        source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Sets por piso') + ' · ' +
        source('https://www.hideoutgacha.com/games/black-clover-m/stage-guide','Rendimiento por intento') + ' · ' +
        source('https://www.hideoutgacha.com/games/black-clover-m/build-planner','Piezas y stats') + '</p>';
    if (b && !plan.ruta.length) return cabecera + panel + fuentes;
    const solicitado = plan?.candidatos.find(c => c.modo === id && String(c.piso.n) === q.get('piso'));
    const elegido = plan && (solicitado || (q.has('piso') && plan.ruta.find(c=>c.modo===id)) || plan.ruta[0]);
    if (elegido && q.has('piso') && !solicitado) history.replaceState(history.state,'',rutaPersonaje(b,q,elegido));
    const set = !b && setsDeMazmorra.includes(q.get('set')) ? q.get('set') : '';
    const filtros=filtrosBotin(q);
    const opcionesSet=set?pisosObjetivo([set],filtros):[];
    const mejor=opcionesSet[0];
    const zonas = Object.keys(mazmorras).filter(m => !set || Object.hasOwn(mazmorras[m].sets, set));
    const manual=opcionesSet.find(c=>c.modo===id && String(c.piso.n)===q.get('piso'));
    const modo = elegido?.modo || manual?.modo || mejor?.modo || (zonas.includes(id) ? id : zonas[0]);
    const zona = mazmorras[modo];
    const candidatosZona = new Map(plan?.candidatos.filter(c=>c.modo===modo).map(c=>[c.piso.n,c]) || []);
    const pisos = zona.pisos.filter(p => p.n<=filtros.limite && (b ? candidatosZona.has(p.n) : !set || opcionesSet.some(c=>c.modo===modo && c.piso.n===p.n)));
    const general=!b && !set ? pisos.reduce((actual,p)=>prioridadEndgame(p.n)>=prioridadEndgame(actual.n)?p:actual) : null;
    const piso = elegido?.piso || manual?.piso || mejor?.piso || pisos.find(p => String(p.n) === q.get('piso')) || general;
    const alternativa=manual && manual!==mejor?manual:elegido && !plan.ruta.some(c=>c.piso===piso)?elegido:null;
    const opciones = selectorBuild(null) + select('set-farmeo', 'Set que buscas', setsDeMazmorra.map(s => [s,s]), set, 'Todos los sets') +
        select('zona-farmeo', 'Mazmorra', zonas.filter(m=>!mejor||opcionesSet.some(c=>c.modo===m)).map(m => [m, mazmorras[m].atributo]), modo)+
        (set?controlesBotin(filtros):selectorLimite(filtros.limite));
    const buscador=b?'':'<div class="farm-fields">'+opciones+'</div>';
    if(!piso)return cabecera+'<section class="farm-picker">'+buscador+'<p>Ningún piso cumple estos filtros. Sube el piso máximo o baja la rareza mínima.</p></section>'+fuentes;
    const sugerencia=mejor?'<div class="route-heading"><h2>'+(mejor.dudoso?'Piso pendiente de confirmar':'Piso recomendado')+'</h2></div><ul class="route-stops"><li><a href="'+
        esc(rutaFarmeo(mejor.modo,set,mejor.piso.n,q))+'">'+mazmorras[mejor.modo].atributo+' · Piso '+mejor.piso.n+
        '</a><div>'+rotuloSet(set)+otrosUtiles(mejor)+motivoPiso(mejor,opcionesSet)+'</div><div class="farm-rate">'+resumenBotin(mejor)+'</div></li></ul>'+criterioBotin(filtros)+compararPisos(opcionesSet,c=>rutaFarmeo(c.modo,set,c.piso.n,q)):'';
    function enlacePiso(p) {
        const cantidad = candidatosZona.get(p.n)?.sets.length || 0;
        const coincidencia = cantidad > 1 ? cantidad+' sets' : '';
        const recomendado=b?plan.ruta.some(c=>c.modo===modo && c.piso.n===p.n):general===p || (mejor?.modo===modo && !mejor.dudoso && mejor.piso.n===p.n);
        return '<a '+(recomendado?'class="farm-best" title="Recomendado" ':'')+'href="' + esc(b ? rutaPersonaje(b,q,{modo,piso:p}) : rutaFarmeo(modo, set, p.n,q)) +
            '" aria-label="Piso ' + p.n + (coincidencia?', '+coincidencia+' pendientes':'') + '"' +
            (p.n === piso.n ? ' aria-current="step"' : '') + '>' + p.n +
            (coincidencia?'<small>'+coincidencia+'</small>':'') + '</a>';
    }
    const tituloPisos = b ? 'Pisos con piezas pendientes · '+zona.atributo : set ? 'Pisos donde cae este set' : 'Pisos de la mazmorra';
    const tipos = {Normal:'Normal', Greater:'Superior', Special:'Especial'};
    const grados = {Normal:['R','SR','SSR','UR','LR'], Greater:['SSR','UR','LR'], Special:['LR']};
    const buscados = b ? new Set(plan.pendientes.map(p => p.set)) : new Set([set]);
    if(plan?.extra)buscados.add(plan.extra);
    const botin = Object.entries(zona.sets).filter(([,s]) => s.pisos.includes(piso.n))
        .sort(([a],[b]) => Number(buscados.has(b)) - Number(buscados.has(a)));
    const objetos = botin.map(([nombre,s]) => {
        const objetivo=pisosObjetivo([nombre],filtros)[0];
        const enlace=objetivo && nombre!==set?'<div class="caption"><a href="'+esc(rutaFarmeo(objetivo.modo,nombre,'',q))+'">'+(objetivo.dudoso?'Sin verificar':'Recomendado')+' · '+
            mazmorras[objetivo.modo].atributo+' '+objetivo.piso.n+' ('+objetivo.grado+')</a></div>':'';
        const rarezas = piso.rarezas.filter(g => grados[s.tipo].includes(g));
        const necesarias = plan?.pendientes.filter(p => p.set === nombre) || [];
        return '<li><div><button type="button" class="set-consulta" data-conjunto="' + esc(nombre) + '" data-grado="' +
            esc(rarezas.at(-1)) + '"><strong>' + rotuloSet(nombre) + '</strong></button>' +
            (necesarias.length ? '<em class="farm-needed">En tu build · '+ necesarias.length +' por conseguir</em>' :
                nombre===plan?.extra ? '<em class="farm-needed">Tu objetivo adicional</em>' : '') + usosDelSet(nombre) + enlace + '</div><span>' + tipos[s.tipo] +
            '<small>' + rarezas.join(' · ') + '</small></span></li>';
    });
    const oleadas = piso.oleadas.map((ola,i) => {
        const cantidades = new Map();
        for (const enemigo of ola) cantidades.set(enemigo, (cantidades.get(enemigo) || 0) + 1);
        const enemigos = Array.from(cantidades, ([nombre,n]) => esc(nombre) + (n > 1 ? ' ×' + n : ''));
        return '<li><b>Oleada ' + (i + 1) + '</b> ' + enemigos.join(' · ') + '</li>';
    });
    const medias = piso.rarezas.map(g => '<li><b>' + esc(g) + '</b> ' +
        (piso.medias[g]*100).toLocaleString('es-ES',{maximumFractionDigits:2}) + '</li>');
    return cabecera + panel + '<section class="farm-picker'+(b?' farm-alternatives':'')+'" aria-label="Buscar pisos">' +
        buscador+sugerencia+(general?guiaEndgame():'')+
        '<div class="farm-floor-label" id="pisos-label">'+filterGlyph('portal')+' '+tituloPisos+'</div><div class="farm-floors" role="group" aria-labelledby="pisos-label">'+
        pisos.map(enlacePiso).join('')+'</div>'+
        (alternativa?'<p class="farm-current">En este piso · '+resumenBotin(alternativa)+'</p>':'')+'</section>' +
        '<section class="farm-stage" aria-label="Detalle del piso">' + sectionTitle('Mazmorra de ' + zona.atributo + ' · Piso ' + piso.n) +
        '<div class="farm-columns"><section><h3>Sets que pueden caer</h3>'+repartoPiso(zona,piso,elegido||manual||mejor)+'<ul class="farm-loot">' + objetos.join('') +
        '</ul><p class="caption">Señala o pulsa un set para ver sus bonos, piezas y stats.</p>' +
        '<details class="farm-yield"><summary>Botín medio por rareza</summary><p>Piezas por cada 100 intentos, una vez agotados los intentos diarios con botín mejorado y sin bonificadores.</p><ul>' +
        medias.join('') + '</ul><p>El porcentaje de obtener una pieza concreta en un intento sigue sin verificar.</p></details></section>' +
        '<section><h3>Preparar el combate</h3><dl class="farm-stats"><div><dt>Atributo con ventaja</dt><dd>' +
        piso.ventaja + '</dd></div><div><dt>Poder de combate de referencia</dt><dd>' +
        piso.poder.toLocaleString('es-ES') + '</dd></div><div><dt>Aguante por intento</dt><dd>' + piso.coste +
        ' <small>(coste base)</small></dd></div></dl><details><summary>Cómo aprovechar el atributo y el aguante</summary><p>Lleva un atacante de '+esc(piso.ventaja)+' contra los enemigos de '+esc(zona.atributo)+'. Al apuntar, <strong>GREAT</strong> indica ventaja de atributo (+20 % de daño, +10 % de CRIT Rate y 1 SP al atacar). En un ataque en área basta con alcanzar a un enemigo en desventaja para ganar ese SP. '+source('https://www.hideoutgacha.com/games/black-clover-m/classes-and-attributes','Ventaja de atributo')+'</p><p>En un piso ya superado, el multiplicador de hasta ×3 permite cobrar varias recompensas en un combate y consume el aguante correspondiente. Aprovecha los intentos diarios de botín mejorado en un piso que dé los sets que buscas. '+source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Botín y multiplicadores')+'</p></details><details><summary>Enemigos de las ' + oleadas.length +
        ' oleadas</summary><ol class="farm-waves">' + oleadas.join('') + '</ol></details><div class="farm-links">' +
        button(modeLink('equipos', modo), 'Ver equipo y sustitutos') + button(modeLink('tiers', modo), 'Tier list de la mazmorra', 'textlink') +
        '</div></section></div></section>' + fuentes;
}
