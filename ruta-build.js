'use strict';

const rarezasFarmeo = ['R','SR','SSR','UR','LR'];

// La fuente publica medias por rareza redondeadas a cuatro decimales. Al
// sumar varias, no usamos las centésimas por 100 intentos para desempatar.
function rendimientoPiso(piso, grado) {
    const permitidas = rarezasFarmeo.slice(rarezasFarmeo.indexOf(grado)).filter(g => g in piso.medias);
    const total = permitidas.reduce((suma,g) => suma + piso.medias[g], 0) * 100;
    return Number(total.toFixed(permitidas.length > 1 ? 1 : 2));
}

function etiquetaRendimiento(grado) {
    return grado === 'R' ? 'de cualquier rareza' : grado === 'LR' ? 'LR' : grado + ' o superiores';
}

function filtrosBotin(q) {
    return {
        limite:Math.max(1,Math.min(15,parseInt(q.get('hasta'),10)||15)),
        grado:rarezasFarmeo.includes(q.get('min'))?q.get('min'):'auto',
        orden:['altura','botin'].includes(q.get('orden'))?q.get('orden'):'aguante'
    };
}

function controlesBotin({limite,grado,orden}) {
    return select('hasta','Piso máximo',Array.from({length:15},(_,i)=>[String(i+1),'Piso '+(i+1)]),String(limite))+
        select('min','Rareza mínima',[['auto','La más alta disponible'],...rarezasFarmeo.map(g=>[g,g==='R'?'Cualquier rareza':g])],grado)+
        select('orden','Priorizar',[['aguante','Más botín por aguante'],['botin','Más botín por intento'],['altura','Piso más difícil']],orden);
}

function compararBotin(a,b,{orden,grado}) {
    if(orden==='altura' && a.piso.n!==b.piso.n)return b.piso.n-a.piso.n;
    const diferencia=orden==='botin'?b.media-a.media:b.eficiencia-a.eficiencia;
    return (grado==='auto'?rarezasFarmeo.indexOf(b.grado)-rarezasFarmeo.indexOf(a.grado):0) ||
        diferencia || b.sets.length-a.sets.length || a.piso.coste-b.piso.coste || a.piso.poder-b.piso.poder;
}

function pisosObjetivo(nombres,{limite,grado,orden}) {
    const candidatos=[];
    for(const [modo,zona] of Object.entries(mazmorras)){
        for(const piso of zona.pisos){
            if(piso.n>limite)continue;
            const grupos=new Map();
            for(const s of nombres){
                if(!zona.sets[s]?.pisos.includes(piso.n))continue;
                const pieza=Object.values(CLAN.setsFarmeo[s].piezas)[0];
                const validas=piso.rarezas.filter(g=>pieza[g] && rarezasFarmeo.indexOf(g)>=rarezasFarmeo.indexOf(grado));
                const minima=grado==='auto'?validas.at(-1):validas[0];
                if(!minima)continue;
                if(!grupos.has(minima))grupos.set(minima,[]);
                grupos.get(minima).push(s);
            }
            for(const [minima,sets] of grupos){
                const media=rendimientoPiso(piso,minima);
                candidatos.push({modo,piso,sets,grado:minima,media,eficiencia:media/piso.coste});
            }
        }
    }
    return candidatos.sort((a,b)=>compararBotin(a,b,{orden,grado}));
}

function cifraBotin(n){
    return n.toLocaleString('es-ES',{maximumFractionDigits:2});
}

function resumenBotin(c){
    return '<b>'+cifraBotin(c.eficiencia)+' piezas '+etiquetaRendimiento(c.grado)+' / 100 de aguante</b><small>'+
        cifraBotin(c.media)+' / 100 intentos · '+c.piso.coste+' de aguante por intento</small>';
}

function criterioBotin({grado,orden}){
    const motivo={aguante:'Se recomienda el mayor rendimiento por aguante.',botin:'Se prioriza el botín por intento.',altura:'Se prioriza el piso más alto.'};
    return '<p class="caption">'+motivo[orden]+(grado==='auto'?' Para cada set se busca la rareza más alta a tu alcance.':'')+
        ' Las medias incluyen todos los sets del piso, sin bonificación diaria. La probabilidad de cada set o pieza sigue sin verificar.</p>';
}

function planDeBuild(b, q) {
    const obtenidas = new Set((q.get('tengo') || '').split(',').map(Number));
    const pendientes = b.piezas.filter(p => !obtenidas.has(p.numero));
    const filtros=filtrosBotin(q);
    const faltan = new Set(pendientes.map(p => p.set));
    const candidatos=pisosObjetivo(faltan,filtros);
    for(const c of candidatos){
        const zona=mazmorras[c.modo];
        c.especiales=Object.keys(zona.sets).filter(s=>zona.sets[s].tipo==='Special' &&
            zona.sets[s].pisos.includes(c.piso.n) && !b.piezas.some(p=>p.set===s));
    }
    const disponibles=[...new Set(candidatos.flatMap(c=>c.especiales))].sort();
    const pedido=q.get('extra');
    const extra=Object.values(mazmorras).some(z=>Object.hasOwn(z.sets,pedido)&&z.sets[pedido].tipo==='Special')?pedido:'';
    const ruta = [];
    let comparacion;
    while (faltan.size) {
        const opciones = candidatos.map(c => ({...c,sets:c.sets.filter(s => faltan.has(s))})).filter(c => c.sets.length);
        if (!opciones.length) break;
        // Solo se desvía una parada: el resto sigue la ruta normal de la build.
        const compartido=extra && !comparacion && opciones.find(c=>c.especiales.includes(extra));
        const primero = compartido || opciones[0];
        if(compartido){
            const solo=opciones.find(c=>compartido.sets.every(s=>c.sets.includes(s)));
            comparacion={solo,compartido};
        }
        ruta.push(primero);
        primero.sets.forEach(s => faltan.delete(s));
    }
    const conjunta=!extra && candidatos.find(c=>c.sets.length>1 &&
        c.sets.every(s=>ruta.some(r=>r.sets.includes(s) && r.grado===c.grado)) &&
        !ruta.some(r=>c.sets.every(s=>r.sets.includes(s))));
    return {ruta,pendientes,...filtros,faltan,candidatos,disponibles,extra,comparacion,conjunta};
}

function rutaPersonaje(b, q, destino) {
    const params = new URLSearchParams(q);
    params.set('build', b.id);
    if(b.avanzado)params.set('etapa','superior');
    params.delete('set');
    if (destino) params.set('piso', destino.piso.n);
    else params.delete('piso');
    return '#farmeo/' + (destino?.modo || 'equipo-poder') + '?' + params;
}

function selectorBuild(b) {
    const seleccionado = b ? '<div class="mage-chosen">'+identidadBuscador(mage.get(b.id))+
        '<button type="button" data-sin-build aria-label="Quitar personaje" title="Quitar personaje">×</button></div>' : '';
    return '<div class="field mage-picker"><label for="mage-query">Personaje y variante</label>'+seleccionado+
        '<div class="mage-search"><div>'+icon('search')+'<input id="mage-query" type="text" role="combobox" autocomplete="off" aria-autocomplete="list" aria-controls="mage-results" aria-expanded="false" placeholder="'+
        (b?'Buscar otro personaje…':'Buscar por nombre o variante…')+'"><button type="button" class="mage-toggle" aria-label="Mostrar todas las variantes" aria-controls="mage-results">'+filterGlyph('down')+'</button></div>'+
        '<div class="mage-menu" tabindex="-1" hidden><div id="mage-results" role="listbox" aria-label="Personajes con build"></div><p data-mage-empty hidden>No hay coincidencias. Prueba con otro nombre, atributo o rol.</p></div></div>'+
        '<span class="picker-status" role="status"></span></div>';
}

function identidadBuscador(m) {
    return face(m)+'<span class="mage-identity"><b>'+esc(m.nombre)+'</b><span>'+esc(variant(m))+'</span><small>'+
        (m.icono_afinidad?'<img alt="" src="'+esc(m.icono_afinidad)+'">':'')+esc(m.afinidad)+' · '+
        (m.icono_rol?'<img alt="" src="'+esc(m.icono_rol)+'">':'')+esc(clean(m.rol))+'</small></span>';
}

function objetivoAdicional(b,plan,q) {
    if(!plan.pendientes.length || (!plan.disponibles.length && !plan.extra))return '';
    const nombres=[...new Set([...plan.disponibles,plan.extra].filter(Boolean))];
    const ficha=s=>s?' data-conjunto="'+esc(s)+'" data-grado="LR"':'';
    const opciones=['',...nombres].map(s=>'<button type="button" data-elegir-extra="'+esc(s)+'"'+ficha(s)+
        ' aria-pressed="'+(s===plan.extra)+'">'+(s?iconoSet(s):filterGlyph('box'))+esc(s||'Solo la build')+'</button>').join('');
    const control='<div class="field"><span id="rotulo-extra">Set especial para otro personaje</span>'+
        '<details class="especial-picker"><summary aria-labelledby="rotulo-extra valor-extra"'+ficha(plan.extra)+'>'+
        (plan.extra?iconoSet(plan.extra):filterGlyph('box'))+'<span id="valor-extra">'+esc(plan.extra||'Solo la build')+'</span></summary>'+
        '<div class="especial-opciones" role="group" aria-labelledby="rotulo-extra">'+opciones+'</div></details></div>';
    let detalle='<p>Elige un set que vayas a equipar para buscarlo en el mismo piso que las piezas pendientes.</p>';
    if(plan.extra && !plan.comparacion){
        detalle='<p>Con las piezas pendientes y el piso máximo actuales, ningún piso permite buscar ambos objetivos. Se muestra la ruta de la build.</p>';
    }else if(plan.comparacion){
        const {solo,compartido}=plan.comparacion;
        const mismo=solo.modo===compartido.modo && solo.piso.n===compartido.piso.n;
        const quitar=new URLSearchParams(q);quitar.delete('extra');
        const bono='<p><b>Bono de 2 piezas</b> · '+esc(window.CLAN.setsFarmeo[plan.extra].bonos[0])+'</p>';
        const destino=c=>mazmorras[c.modo].atributo+' '+c.piso.n;
        function fila(nombre,c) {
            const lr=(100*(c.piso.medias.LR||0)/c.piso.coste).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
            return '<tr><th scope="row">'+nombre+'</th><td><a data-destino href="'+esc(rutaPersonaje(b,q,c))+'">'+destino(c)+'</a></td><td>'+lr+'</td></tr>';
        }
        const tabla=mismo?'<p><strong>'+destino(compartido)+'</strong> ya era el piso recomendado para '+compartido.sets.map(rotuloSet).join(' y ')+'. Allí también puede caer '+rotuloSet(plan.extra)+'.</p>':
            '<table class="farm-compare"><caption>Dos formas de buscar '+compartido.sets.map(rotuloSet).join(' y ')+'</caption><thead><tr><th scope="col">Objetivo</th><th scope="col">Piso</th><th scope="col">Piezas LR por 100 de aguante</th></tr></thead><tbody>'+
            fila('Solo la build',solo)+fila('Build + especial',compartido)+'</tbody></table><p class="caption">Media de todos los sets con el mismo gasto de aguante, sin bonificación diaria.</p>';
        detalle=bono+tabla+button(rutaPersonaje(b,quitar,solo),'Ya tengo el especial · volver a la build','textlink');
    }
    return '<div class="farm-secondary"><div>'+control+'</div><div class="farm-trade">'+detalle+'</div></div>';
}

function panelDeRuta(b, plan, q) {
    const {ruta,pendientes,faltan} = plan;
    const grupos=[['pvp','PvP · Arena'],['pve','PvE']];
    if(!b.enfoque)grupos.unshift(['','Build inicial']);
    const controles = selectorBuild(b) + select('perfil-farmeo','Equipamiento',grupos,b.enfoque||'')+selectorEtapa(b)+controlesBotin(plan);
    const pasos = ruta.map(c => {
        const titulo = mazmorras[c.modo].atributo + ' · Piso ' + c.piso.n;
        return '<li><a data-destino href="' + esc(rutaPersonaje(b,q,c)) + '">' + esc(titulo) + '</a><div><strong>' +
            (c.sets.length > 1 ? c.sets.length + ' sets en el mismo piso' : '1 set pendiente') +
            '</strong><span>' + c.sets.map(rotuloSet).join(' + ') + '</span>' +
            (c===plan.comparacion?.compartido?'<span class="farm-needed">También puede caer '+rotuloSet(plan.extra)+'</span>':'') +
            '</div><div class="farm-rate">'+resumenBotin(c)+'</div></li>';
    }).join('');
    const inventario = b.piezas.map(p => '<label><input type="checkbox" name="pieza-lista" value="' + p.numero + '"' +
        (pendientes.includes(p) ? '' : ' checked') + '><span><b>' + esc(p.objeto) + '</b><small>' +
        rotuloSet(p.set) + ' · ' + esc(p.esquina + ' · ' + stats(p.principal)) + '</small></span></label>').join('');
    const aviso = faltan.size ? '<p>Para buscar ' + [...faltan].map(rotuloSet).join(', ') +
        ', sube el límite de piso o reduce la rareza mínima.</p>' : '';
    const conjunta=plan.conjunta;
    const alternativa=conjunta?'<p><strong>Para buscar ambos sets a la vez</strong> · <a href="'+
        esc(rutaPersonaje(b,q,conjunta))+'">'+mazmorras[conjunta.modo].atributo+' '+conjunta.piso.n+
        '</a> puede dar '+conjunta.sets.map(rotuloSet).join(' y ')+'.</p>':'';
    return '<section class="farm-picker farm-plan"><div class="farm-fields">' + controles + '</div>' +
        objetivoAdicional(b,plan,q)+'<div class="route-heading"><h2>Pisos que conviene repetir</h2>' + button(charLink(b.id,b.enfoque==='pvp'?'arena-ataque':'historia')+(b.enfoque?'&enfoque='+b.enfoque:'')+(b.avanzado?'&etapa=superior':''),'Ver build','textlink') +
        '</div>' + (pasos ? '<ul class="route-stops">' + pasos + '</ul>' : '') + aviso +
        (!pendientes.length ? '<p>Ya tienes las seis piezas de esta build.</p>' : '') +
        alternativa+(pasos ? criterioBotin(plan) : '') +
        '<details class="farm-owned"><summary>Piezas que ya tengo · ' + (b.piezas.length-pendientes.length) + ' de ' + b.piezas.length +
        '</summary><div>' + inventario + '</div><p class="caption">El enlace de esta ruta guarda las piezas que marques.</p></details></section>';
}

function contenidoAyudaSet(btn) {
    const nombre = btn.dataset.conjunto, grado = btn.dataset.grado;
    const s = window.CLAN.setsFarmeo[nombre];
    const piezas = Object.entries(s.piezas).map(([nombre,porGrado]) => {
        const valores = Object.entries(porGrado[grado]).map(([k,v]) => k + ' +' + v.toLocaleString('es-ES'));
        return '<li><strong>' + esc(nombre) + '</strong><span>' + esc(valores.join(' o ')) + '</span></li>';
    });
    const contenido = document.createElement('div');
    contenido.className = 'set-preview';
    contenido.innerHTML = '<strong class="estado-titulo">' + rotuloSet(nombre) + '</strong>' +
        s.bonos.map((v,i) => '<p><b>' + (2+i*2) + ' piezas</b> · ' + esc(v) + '</p>').join('') +
        '<h4>Stat principal a +0 · ' + esc(grado) + '</h4><ul>' + piezas.join('') +
        '</ul><small>Probabilidad por pieza e intento · Sin verificar</small>';
    return contenido;
}
