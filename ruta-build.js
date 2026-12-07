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
        orden:['objetivo','altura','botin','aguante'].includes(q.get('orden'))?q.get('orden'):'endgame'
    };
}

function selectorLimite(limite){
    return select('hasta','Piso máximo',Array.from({length:15},(_,i)=>[String(i+1),'Piso '+(i+1)]),String(limite));
}

function controlesBotin({limite,grado,orden}) {
    return selectorLimite(limite)+
        select('min','Rareza mínima',[['auto','La más alta disponible'],...rarezasFarmeo.map(g=>[g,g==='R'?'Cualquier rareza':g])],grado)+
        select('orden','Priorizar',[['endgame','Endgame · 15 o 12'],['objetivo','Piezas útiles por aguante'],['aguante','Botín total por aguante'],['botin','Botín total por intento'],['altura','Piso más difícil']],orden);
}

function prioridadEndgame(n){
    if(n===15)return 2;
    if(n===12)return 1;
    return 0;
}

function compararBotin(a,b,{orden,grado}) {
    if((orden==='objetivo'||orden==='endgame') && a.dudoso!==b.dudoso)return Number(a.dudoso)-Number(b.dudoso);
    if(orden==='endgame'){
        const prioridad=prioridadEndgame(b.piso.n)-prioridadEndgame(a.piso.n);
        if(prioridad)return prioridad;
    }
    if(orden==='altura' && a.piso.n!==b.piso.n)return b.piso.n-a.piso.n;
    const campo={endgame:'aprovechable',objetivo:'aprovechable',botin:'media',aguante:'eficiencia',altura:'eficiencia'}[orden];
    const diferencia=b[campo]-a[campo];
    return (grado==='auto'?rarezasFarmeo.indexOf(b.grado)-rarezasFarmeo.indexOf(a.grado):0) ||
        diferencia || b.util-a.util || b.sets.length-a.sets.length || a.piso.coste-b.piso.coste || a.piso.poder-b.piso.poder;
}

// Una pieza usada por varios magos solo ocupa una entrada en la tabla de botín.
const usoEquipo=new Map();
for(const b of CLAN.builds){
    for(const [etapa,modos] of [['Inicial',b.piezasModo],['Superior',b.superior],...Object.entries(b.finales).flatMap(([modo,f])=>Object.entries(f.planes).map(([k,v])=>[k==='perjuicios'?'7 · Perjuicios':k==='ocho'?'8 piezas':k==='defpen'?'7 · DEF PEN':k==='pen'?'7 · PEN y ACC':'7 piezas',{[modo]:v}]))]){
        for(const [modo,config] of Object.entries(modos)){
            for(const p of config.piezas||config){
                if(p.libre)continue;
                if(!usoEquipo.has(p.set))usoEquipo.set(p.set,{piezas:new Set(),magos:new Map()});
                const uso=usoEquipo.get(p.set);
                if(etapa!=='Inicial')uso.piezas.add(p.objeto);
                if(!uso.magos.has(b.id))uso.magos.set(b.id,new Set());
                uso.magos.get(b.id).add(etapa+' · '+modo);
            }
        }
    }
}

// Estimación por rareza. Los especiales LR no compiten por las piezas UR.
function estimarObjetivo(c,sets,pendientes){
    const buscadas=pendientes?pendientes.filter(p=>sets.includes(p.set)).length:4*sets.length;
    const grados=c.piso.rarezas.filter(g=>rarezasFarmeo.indexOf(g)>=rarezasFarmeo.indexOf(c.grado));
    const porPieza=grados.reduce((suma,g)=>suma+c.piso.medias[g]/c.piso.piezasPorRareza[g],0);
    const util=100*porPieza*buscadas/c.piso.coste;
    return {...c,sets,buscadas,util,aprovechable:util+c.adicional};
}

function pisosObjetivo(nombres,{limite,grado,orden},pendientes,excluir=nombres) {
    const candidatos=[];
    const propios=new Set(excluir);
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
                const dudoso=piso.n===13 && sets.some(s=>zona.sets[s].tipo==='Special');
                const otros=Object.keys(zona.sets).filter(s=>!propios.has(s) && usoEquipo.get(s)?.piezas.size &&
                    (orden!=='endgame'||zona.sets[s].tipo==='Greater') &&
                    zona.sets[s].pisos.includes(piso.n) && !(piso.n===13 && zona.sets[s].tipo==='Special'));
                let adicional=0;
                for(const g of piso.rarezas.slice(piso.rarezas.indexOf(minima))){
                    const cantidad=otros.reduce((n,s)=>n+(Object.values(CLAN.setsFarmeo[s].piezas)[0][g]?usoEquipo.get(s).piezas.size:0),0);
                    adicional+=100*piso.medias[g]*cantidad/piso.piezasPorRareza[g]/piso.coste;
                }
                candidatos.push(estimarObjetivo({modo,piso,grado:minima,media,dudoso,otros,adicional,orden,eficiencia:media/piso.coste},sets,pendientes));
            }
        }
    }
    return candidatos.sort((a,b)=>compararBotin(a,b,{orden,grado}));
}

function cifraBotin(n){
    return n.toLocaleString('es-ES',{maximumFractionDigits:2});
}

function porcentajeUtil(c){
    return cifraBotin(100*c.aprovechable/c.eficiencia)+' %';
}

function resumenBotin(c){
    const posibles=c.piso.rarezas.filter(g=>rarezasFarmeo.indexOf(g)>=rarezasFarmeo.indexOf(c.grado))
        .map(g=>c.piso.piezasPorRareza[g]+' '+g).join(', ');
    const reparto=c.dudoso?'<b>Disponibilidad sin verificar en el piso 13</b>':
        '<b>≈ '+cifraUtil(c.aprovechable)+' útiles / 100 de aguante</b><small>Objetivo ≈ '+cifraUtil(c.util)+' · Otros sets ≈ '+cifraUtil(c.adicional)+'</small>'+
        '<small>≈ '+porcentajeUtil(c)+' útil · '+cifraUtil(c.aprovechable*c.piso.coste)+' útiles / 100 intentos</small>';
    return reparto+'<small>Botín posible · '+posibles+' · Coste '+c.piso.coste+'</small><small>'+
        cifraBotin(c.eficiencia)+' piezas '+etiquetaRendimiento(c.grado)+' en total / 100 de aguante · '+cifraBotin(c.media)+' / 100 intentos</small>';
}

function cifraUtil(n){
    return n.toLocaleString('es-ES',{maximumSignificantDigits:3});
}

function usoPorSet(s){
    const uso=usoEquipo.get(s);
    if(!uso)return 'Situacional · fuera de las 28 builds';
    return uso.piezas.size?uso.piezas.size+' de 4 piezas en builds superiores':'Solo en builds iniciales';
}

const condicionSet={
    "Academy's New Semester":'Gana daño cuando caen aliados. En un farmeo estable rara vez se activa.',
    'An Insight into Hardships':'Interesa para generar SP si el debilitador puede gestionar el Silencio propio.',
    'Ancient Hunter':'Útil si fallas golpes por falta de ACC.',
    'Flourishing Green':'El sanador necesita que caiga un aliado para aprovechar el bono.',
    'Meticulous Tailor':'Puede adelantar la especial al generar SP. Con cuatro piezas también puede retrasar la Skill 2.',
    "Millionaire's Luxury Item":'Acelera al mago después de la especial. Para ganar el primer turno interesa más la velocidad inicial.',
    "Nature's Wonders":'Interesa si necesitas ACC o penetración contra un rival concreto.',
    "Noble's Inheritance":'El par da menos probabilidad crítica que Magic Beast\'s Nightmare.',
    'Nomad Jester':'Reduce el daño de la principal amenaza rival. Interesa si esa reducción evita una baja.',
    'Nostalgia of Grief':'Requiere una rotación que aproveche Contraataque.',
    'Pieces of the Void':'Interesa si la Skill 1 concentra el daño del atacante.',
    'Resolute Judge':'El par aporta menos probabilidad y daño crítico que Magic Beast\'s Nightmare. Compara el bono de cuatro si completas el set.',
    'Snowfield Warrior':'Interesa para un defensor que recibe varios golpes entre turnos.'
};

function usosDelSet(s){
    const uso=usoEquipo.get(s);
    if(!uso)return '<div class="caption">Situacional · '+esc(condicionSet[s]||CLAN.setsFarmeo[s].bonos[0])+'</div>';
    const filas=[...uso.magos].map(([id,modos])=>{
        const m=mage.get(id);
        return '<li><a href="'+charLink(id,'historia')+'">'+esc(m.nombre+' · '+variant(m))+'</a> · '+esc([...modos].join(', '))+'</li>';
    });
    const piezas=uso.piezas.size?'<p>'+[...uso.piezas].map(esc).join(' · ')+'</p>':'';
    return '<details class="set-users"><summary>'+usoPorSet(s)+' · Ver magos</summary>'+piezas+'<ol>'+filas.join('')+'</ol></details>';
}

function otrosUtiles(c){
    return c.otros.length?'<small class="other-loot">También sirven · '+c.otros.map(rotuloSet).join(', ')+'</small>':'';
}

function motivoPiso(mejor,opciones){
    if(mejor.dudoso)return '';
    if(mejor.orden==='endgame')return prioridadEndgame(mejor.piso.n)?'':
        '<p class="caption">El 15 y el 12 quedan fuera de tus filtros o no dan este objetivo. Este piso es la alternativa compatible.</p>';
    const comparables=opciones.filter(c=>!c.dudoso && c.modo===mejor.modo && c.grado===mejor.grado &&
        c.sets.length===mejor.sets.length && mejor.sets.every(s=>c.sets.includes(s)));
    const alto=comparables.reduce((a,c)=>c.piso.n>a.piso.n?c:a,mejor);
    const directo=comparables.reduce((a,c)=>c.util>a.util?c:a,mejor);
    let texto='';
    if(alto.aprovechable<mejor.aprovechable){
        const ventaja=100*(mejor.aprovechable/alto.aprovechable-1);
        texto='Con el mismo aguante, el piso '+mejor.piso.n+' da aproximadamente un '+cifraBotin(ventaja)+
            ' % más de piezas útiles que el '+alto.piso.n+'. La parte aprovechable del botín se estima en '+porcentajeUtil(mejor)+' y '+porcentajeUtil(alto)+', respectivamente.';
    }
    if(directo.util>mejor.util)texto+=' Si solo te interesa el objetivo, el piso '+directo.piso.n+' rinde más para esas piezas.';
    return texto?'<p class="caption">'+esc(texto.trim())+'</p>':'';
}

function guiaEndgame(){
    return '<p><strong>Farmea el 15 si lo completas con regularidad. Si aún no puedes, repite el 12.</strong> Ajusta el piso máximo a tu progreso. Para cada set se comprueba dónde cae y qué rarezas admite.</p>'+
        '<details><summary>Resultados del clan en Poder · 250 intentos</summary>'+
        '<p>En el piso 15 obtuvimos 8 piezas LR de sets superiores en 100 intentos (0,57 por 100 de aguante). En el 12 obtuvimos 8 en 150 intentos (0,41). Con las formas de las builds originales, la diferencia se reducía a 0,43 frente a 0,41.</p>'+
        '<p>Son resultados provisionales con bonos del 6 % y del 9 %. Aplicamos la misma prioridad a Técnica y Sentido como orientación. La comparación por piso estima el reparto suponiendo igual probabilidad por pieza de la misma rareza, sin bono diario.</p></details>';
}

function criterioBotin({grado,orden}){
    if(orden==='endgame')return guiaEndgame()+
        '<p class="caption">La prioridad 15 → 12 sigue la experiencia del clan en Poder y se aplica también a Técnica y Sentido. Las cifras de la tabla estiman el botín con reparto uniforme y pueden favorecer otro piso. Cuentan tu objetivo y las piezas de otros sets superiores usadas en las builds.</p>';
    const motivo={objetivo:'Se priorizan las piezas útiles por cada 100 de aguante entre los pisos que dan tu objetivo.',aguante:'Se prioriza el botín total por aguante.',botin:'Se prioriza el botín total por intento.',altura:'Se prioriza el piso más alto.'};
    return '<p class="caption">'+motivo[orden]+(grado==='auto'?' Para cada set se busca la rareza más alta a tu alcance.':'')+
        ' Cuentan tu objetivo y las piezas de otros sets usadas en las configuraciones avanzadas de los 28 magos en Arena o PvE. Las piezas iniciales, situacionales o sin identificar solo suman si son tu objetivo.</p>'+
        '<p class="caption">Estimación con igual probabilidad por pieza dentro de cada rareza, antes de las stats y sin el bono diario. El porcentaje mide la parte útil del botín. La probabilidad de conseguir una pieza concreta en un intento sigue sin verificar.</p>'+
        '<details><summary>Cómo influye el número de piezas posibles</summary><p>Para cada rareza multiplicamos el botín medio por la proporción de piezas que buscas. Un set completo cuenta como cuatro piezas. En una build solo cuentan las que te faltan. Al marcar una como conseguida se recalcula la ruta.</p><p>Usamos la guía de equipo para localizar los sets y el recuento de piezas de la guía de pisos para estimar el reparto. Las listas no siempre coinciden. En Técnica y Sentido, la guía de equipo sitúa especiales desde el 13 y el recuento de LR aumenta en el 14. Comprueba el botín del 13 en el juego si buscas un especial.</p></details>';
}

function planDeBuild(b, q) {
    const obtenidas = new Set((q.get('tengo') || '').split(',').map(Number));
    const pendientes = b.piezas.filter(p => !obtenidas.has(p.numero));
    const filtros=filtrosBotin(q);
    const faltan = new Set(pendientes.map(p => p.set));
    const candidatos=pisosObjetivo(faltan,filtros,pendientes,b.piezas.map(p=>p.set));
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
        const opciones = candidatos.map(c=>estimarObjetivo(c,c.sets.filter(s=>faltan.has(s)),pendientes))
            .filter(c=>c.sets.length).sort((a,b)=>compararBotin(a,b,filtros));
        if (!opciones.length) break;
        // Solo se desvía una parada: el resto sigue la ruta normal de la build.
        const compartido=extra && !comparacion && opciones.find(c=>c.piso.n!==13 && c.especiales.includes(extra));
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
    if(b.enfoque)params.set('etapa',b.etapa||'inicial');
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
        detalle='<p>Con estos filtros, ningún piso permite confirmar ambos objetivos. Si buscas un especial en el piso 13, comprueba su disponibilidad en el juego.</p>';
    }else if(plan.comparacion){
        const {solo,compartido}=plan.comparacion;
        const mismo=solo.modo===compartido.modo && solo.piso.n===compartido.piso.n;
        const quitar=new URLSearchParams(q);quitar.delete('extra');
        const bono='<p><b>Bono de 2 piezas</b> · '+esc(window.CLAN.setsFarmeo[plan.extra].bonos[0])+'</p>';
        const destino=c=>mazmorras[c.modo].atributo+' '+c.piso.n;
        function fila(nombre,c) {
            const lr=(100*(c.piso.medias.LR||0)/c.piso.coste).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
            const buscadas=estimarObjetivo(c,compartido.sets,plan.pendientes);
            return '<tr><th scope="row">'+nombre+'</th><td><a data-destino href="'+esc(rutaPersonaje(b,q,c))+'">'+destino(c)+'</a></td><td>≈ '+cifraUtil(buscadas.util)+'</td><td>'+lr+'</td></tr>';
        }
        const tabla=mismo?'<p><strong>'+destino(compartido)+'</strong> ya era el piso recomendado para '+compartido.sets.map(rotuloSet).join(' y ')+'. Allí también puede caer '+rotuloSet(plan.extra)+'.</p>':
            '<table class="farm-compare"><caption>Por 100 de aguante · '+compartido.sets.map(rotuloSet).join(' y ')+'</caption><thead><tr><th scope="col">Objetivo</th><th scope="col">Piso</th><th scope="col">Build</th><th scope="col">LR totales</th></tr></thead><tbody>'+
            fila('Solo la build',solo)+fila('Build + especial',compartido)+'</tbody></table><p class="caption">La columna Build estima las piezas pendientes con tu filtro de rareza. El especial se busca aparte en el mismo combate.</p>';
        detalle=bono+tabla+button(rutaPersonaje(b,quitar,solo),'Ya tengo el especial · volver a la build','textlink');
    }
    return '<div class="farm-secondary"><div>'+control+'</div><div class="farm-trade">'+detalle+'</div></div>';
}

function cambiarBuildFarmeo(q,enfoque,etapa){
    const anterior=buildDeRuta(q),params=new URLSearchParams(q);
    params.set('enfoque',enfoque);
    if(etapa==null)params.delete('etapa');
    else params.set('etapa',etapa||'inicial');
    params.delete('extra');
    const nueva=buildDeRuta(params);
    const marcadas=new Set((q.get('tengo')||'').split(',').map(Number));
    const comunes=nueva.piezas.filter(p=>anterior.piezas.some(a=>marcadas.has(a.numero)&&a.objeto===p.objeto&&a.principal===p.principal));
    if(comunes.length)params.set('tengo',comunes.map(p=>p.numero).join(','));
    else params.delete('tengo');
    return rutaPersonaje(nueva,params);
}

function tablerosFarmeo(b,q){
    const rec=b.final.recomendada;
    const opciones=b.id==='123601'?etapasFinales(b):[['','7 · Inicial'],...etapasFinales(b)];
    const enlaces=opciones.map(([k,nombre])=>{
        const actual=k===b.etapa;
        const piezas=k?(k==='superior'?b.superior[b.clave]:b.final.planes[k]).piezas:b.piezasModo[b.clave];
        const libres=piezas.filter(p=>p.libre).length;
        const detalle=libres?(piezas.length-libres)+' de conjunto · '+libres+(libres===1?' libre':' libres'):piezas.length+' de conjunto';
        return '<a data-tablero-farm href="'+esc(cambiarBuildFarmeo(q,b.enfoque,k))+'"'+(actual?' aria-current="true"':'')+'>'+
            '<strong>'+esc(nombre.replace(' · ',' piezas · '))+'</strong><span>'+detalle+'</span>'+
            '<small>'+[k===rec?'Recomendada':'',actual?'Seleccionada':''].filter(Boolean).join(' · ')+'</small></a>';
    }).join('');
    return '<div class="farm-boards" role="group" aria-label="Tablero para farmear">'+enlaces+'</div>'+elegirPar(b,k=>cambiarBuildFarmeo(q,b.enfoque,k))+
        '<p class="farm-reason">'+textoConSets(b.etapa===rec?b.final.uso:b.avanzado?.motivo||'La ruta inicial usa las formas de las piezas SSR, UR y LR.')+'</p>'+
        ((b.avanzado||b.inicio[b.clave].alto).cambio?'<p>'+esc((b.avanzado||b.inicio[b.clave].alto).cambio)+'</p>':'');
}

function panelDeRuta(b, plan, q) {
    const {ruta,pendientes,faltan} = plan;
    const grupos=[['pvp','PvP · Arena'],['pve','PvE']];
    const controles = selectorBuild(b) + select('perfil-farmeo','Modo de juego',grupos,b.enfoque)+selectorEtapa(b)+controlesBotin(plan);
    const pasos = ruta.map(c => {
        const titulo = mazmorras[c.modo].atributo + ' · Piso ' + c.piso.n;
        return '<li><a data-destino href="' + esc(rutaPersonaje(b,q,c)) + '">' + esc(titulo) + '</a><div><strong>' +
            (c.sets.length > 1 ? c.sets.length + ' sets en el mismo piso' : '1 set pendiente') +
            '</strong><span>' + c.sets.map(rotuloSet).join(' + ') + '</span>' +otrosUtiles(c)+motivoPiso(c,plan.candidatos)+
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
    return '<section class="farm-picker farm-plan"><div class="farm-fields">' + controles + '</div>' + tablerosFarmeo(b,q) +
        (b.libres?.length?'<p><strong>'+b.libres.length+(b.libres.length===1?' pieza libre':' piezas libres')+'</strong> · '+b.libres.map(p=>esc(p.esquina+' · '+p.huella+' '+stats(p.principal))).join(' / ')+'. Sirve cualquier set. La ruta solo busca las piezas necesarias para activar los bonos.</p>':'')+objetivoAdicional(b,plan,q)+'<div class="route-heading"><h2>Pisos que conviene repetir</h2>' + button(charLink(b.id,b.enfoque==='pvp'?'arena-ataque':'historia')+(b.enfoque?'&enfoque='+b.enfoque:'')+(b.avanzado?'&etapa='+b.etapa:'&etapa=inicial'),'Ver build','textlink') +
        '</div>' + (pasos ? '<ul class="route-stops">' + pasos + '</ul>' : '') + aviso +
        (!pendientes.length?'<p>Ya tienes todas las piezas de los conjuntos recomendados. Revisa los huecos libres con tu inventario.</p>':'') +
        alternativa+(pasos ? criterioBotin(plan)+compararPisos(plan.candidatos,c=>rutaPersonaje(b,q,c)) : '') +
        '<details class="farm-owned"><summary>Piezas de set que ya tengo · ' + (b.piezas.length-pendientes.length) + ' de ' + b.piezas.length +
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
