'use strict';

const mazmorras = window.CLAN.farmeo;
const setsDeMazmorra = [...new Set(Object.values(mazmorras).flatMap(z => Object.keys(z.sets)))].sort();

function rutaFarmeo(modo, set = '', piso = '') {
    const q = new URLSearchParams();
    if (set) q.set('set', set);
    if (piso) q.set('piso', piso);
    return '#farmeo/' + modo + (q.size ? '?' + q : '');
}

function farmeoPieza(p) {
    const [atributo, piso] = p.primer_piso.split(' ');
    const modo = Object.keys(mazmorras).find(id => mazmorras[id].atributo === atributo);
    return '<a href="' + esc(rutaFarmeo(modo, p.set, piso)) + '" aria-label="' +
        esc('Dónde conseguir ' + p.objeto + ' en ' + p.primer_piso) + '">' + esc(p.primer_piso) + '</a>';
}

function guiaDePisos(id, q) {
    const b = buildDeRuta(q);
    const plan = b && planDeBuild(b,q);
    const cabecera = '<header class="pagetop farm-title"><h1>Farmeo de equipo</h1><div class="headtools">' + share() +
        '</div></header><p class="intro">Las tres mazmorras de equipo se abren al completar <i>Dangerous Dungeon</i> en el capítulo 2.</p>';
    const panel = b ? panelDeRuta(b,plan,q) : '';
    const fuentes = '<p class="farm-sources">Datos previos al lanzamiento · 30 nov 2026. ' +
        source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Sets por piso') + ' · ' +
        source('https://www.hideoutgacha.com/games/black-clover-m/stage-guide','Rendimiento por intento') + ' · ' +
        source('https://www.hideoutgacha.com/games/black-clover-m/build-planner','Piezas y stats') + '</p>';
    if (b && !plan.ruta.length) return cabecera + panel + fuentes;
    const solicitado = plan?.candidatos.find(c => c.modo === id && String(c.piso.n) === q.get('piso'));
    const elegido = plan && (solicitado || plan.ruta.find(c=>c.modo===id) || plan.ruta[0]);
    if (elegido && q.has('piso') && !solicitado) history.replaceState(history.state,'',rutaPersonaje(b,q,elegido));
    const set = !b && setsDeMazmorra.includes(q.get('set')) ? q.get('set') : '';
    const zonas = Object.keys(mazmorras).filter(m => !set || Object.hasOwn(mazmorras[m].sets, set));
    const modo = elegido?.modo || (zonas.includes(id) ? id : zonas[0]);
    const zona = mazmorras[modo];
    const candidatosZona = new Map(plan?.candidatos.filter(c=>c.modo===modo).map(c=>[c.piso.n,c]) || []);
    const pisos = zona.pisos.filter(p => b ? candidatosZona.has(p.n) : !set || zona.sets[set].pisos.includes(p.n));
    const piso = elegido?.piso || pisos.find(p => String(p.n) === q.get('piso')) || pisos[pisos.length-1];
    const opciones = selectorBuild(null) + select('set-farmeo', 'Set que buscas', setsDeMazmorra.map(s => [s,s]), set, 'Todos los sets') +
        select('zona-farmeo', 'Mazmorra', zonas.map(m => [m, mazmorras[m].atributo]), modo);
    function enlacePiso(p) {
        const cantidad = candidatosZona.get(p.n)?.sets.length || 0;
        const coincidencia = cantidad > 1 ? cantidad+' sets' : '';
        return '<a href="' + esc(b ? rutaPersonaje(b,q,{modo,piso:p}) : rutaFarmeo(modo, set, p.n)) +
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
        const rarezas = piso.rarezas.filter(g => grados[s.tipo].includes(g));
        const necesarias = plan?.pendientes.filter(p => p.set === nombre) || [];
        return '<li><div><button type="button" class="set-consulta" data-conjunto="' + esc(nombre) + '" data-grado="' +
            esc(rarezas.at(-1)) + '"><strong>' + rotuloSet(nombre) + '</strong></button>' +
            (necesarias.length ? '<em class="farm-needed">En tu build · '+ necesarias.length +' por conseguir</em>' :
                nombre===plan?.extra ? '<em class="farm-needed">Tu objetivo adicional</em>' : '') + '</div><span>' + tipos[s.tipo] +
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
        (b ? '' : '<div class="farm-fields">' + opciones + '</div>') +
        '<div class="farm-floor-label" id="pisos-label">'+filterGlyph('portal')+' '+tituloPisos+'</div><div class="farm-floors" role="group" aria-labelledby="pisos-label">'+
        pisos.map(enlacePiso).join('')+'</div></section>' +
        '<section class="farm-stage" aria-label="Detalle del piso">' + sectionTitle('Mazmorra de ' + zona.atributo + ' · Piso ' + piso.n) +
        '<div class="farm-columns"><section><h3>Sets que pueden caer</h3><ul class="farm-loot">' + objetos.join('') +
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
