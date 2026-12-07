'use strict';
const {members,modes,teams,builds,keys,values,matrix,guide}=window.CLAN;
const rows=matrix.map(row=>Object.fromEntries(keys.map((key,i)=>[key,values[row[i]]])));
const mage=new Map(members.map(m=>[m.id,m]));
const root=document.querySelector('main');
const baseMode=modes[0].id;
const groupOrder=['S','A','B','C','D','?'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>s==null||s===''||s==='?'?'Sin verificar':s;
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const unique=a=>[...new Set(a)];
const splitRoute=()=>{const [path,query='']=location.hash.slice(1).split('?');return {parts:(path||'inicio').split('/'),q:new URLSearchParams(query)}};
const modeBy=id=>modes.find(m=>m.id===id);
const modeLink=(page,id)=>'#'+page+'/'+id;
const charLink=(id,mode=baseMode)=>'#personaje/'+id+'?modo='+encodeURIComponent(mode);
const color=m=>({Poder:'rojo',Técnica:'azul',Sentido:'verde'})[m.afinidad];
const variant=m=>m.id==='100502'?'Academy azul':m.id==='100501'?'Capitán rojo':m.variante_es;
const name=m=>m.nombre;
const face=m=>'<img class="face '+color(m)+'" src="'+esc(m.retrato)+'" width="54" height="54" alt="">';
const role=m=>'<span class="role">'+(m.icono_rol?'<img src="'+esc(m.icono_rol)+'" width="19" height="19" alt="">':'')+esc(m.rol && m.rol !== '?' ? m.rol : 'Rol sin verificar')+' · '+esc(m.afinidad)+'</span>';
const grade=(g,mark=false)=>'<span class="grade grade-'+(g==='?'?'x':g)+(mark?' rank-grade':'')+'">'+(mark?tierMark(g):'')+esc(clean(g))+'</span>';
const icon=(key)=>{const paths={star:'<path d="m12 3 2.7 5.8 6.3.8-4.6 4.5 1.2 6.3-5.6-3-5.6 3 1.2-6.3L3 9.6l6.3-.8z"/>',ranking:'<path d="M4 20v-7h5v7m0 0V5h6v15m0 0v-9h5v9z"/>',gem:'<path d="m12 2 8 10-8 10-8-10zM4 12h16"/>',shield:'<path d="m12 3 8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6z"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',book:'<path d="M3 4h6l3 2 3-2h6v14h-6l-3 2-3-2H3zM12 6v14"/>',swords:'<path d="m4 3 4 1 12 14-2 2L5 7zM20 3l-4 1-3 4m-5 5-4 5 2 2 5-5M3 15l6 6m6-1 6-6"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',box:'<path d="M4 9h16v11H4zM3 5h18v4H3zM9 13h6"/>',expand:'<path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/>'};return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[key]+'</svg>'};
const button=(url,title,kind='btn')=>'<a class="'+kind+'" href="'+esc(url)+'">'+esc(title)+' '+icon('arrow')+'</a>';
const source=(url,title)=>/^https?:\/\//.test(url)?'<a class="source" href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(title)+' ↗</a>':'';
const inline=s=>esc(clean(s)).replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,(_,label,url)=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+' ↗</a>').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>');
const zoom=(url,title)=>'<button type="button" class="zoom" data-image="'+esc(url)+'" data-title="'+esc(title)+'">'+icon('expand')+' '+esc(title)+'</button>';
const portraitLink=(m,mode=baseMode,extra='')=>'<a class="identity" href="'+charLink(m.id,mode)+'">'+face(m)+'<span><strong>'+esc(name(m))+'</strong><small>'+esc(variant(m))+(extra?' · '+esc(extra):'')+'</small></span></a>';
const filterPaths={
    layers:'m3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5',
    stairs:'M3 20v-5h6v-5h6V5h6', sort:'M4 6h16 M4 12h11 M4 18h6',
    dungeon:'M3 20 9 5h6l6 15z M9 20l3-7 3 7',
    portal:'M4 21v-8c0-5 4-8 8-11 4 3 8 6 8 11v8h-4v-8c0-2.7-1.8-4.6-4-6.4-2.2 1.8-4 3.7-4 6.4v8z M4 14h4m8 0h4M12 2v4',
    card:'M6 3h12v18H6z M12 7l3 4-3 4-3-4z',
    sliders:'M3 7h8m4 0h6M3 17h2m4 0h12M11 4v6m-6 4v6',
    down:'m6 9 6 6 6-6',
    map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15m6-12v15'
};
function filterGlyph(key){
    const shape=filterIconShapes[key]||(filterPaths[key]?'<path d="'+filterPaths[key]+'"/>':'');
    return shape?'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shape+'</svg>':icon(key);
}
// Cada hoja nace en el mismo punto. El tallo deja abierta la base del trébol.
const rankLeaves={S:[-132,-66,0,66,132],A:[-116,-38,38,116],B:[-82,0,82],C:[-48,48],D:[0]};
function tierMark(tier){
    if(tier==='?')return filterGlyph('circle-help');
    const leaves=rankLeaves[tier]||rankLeaves.A;
    const petals=leaves.map(angle=>'<path transform="rotate('+angle+' 12 12)" d="M12 10.5C11 9.1 7.8 6.1 8.8 3.7C9.6 2 11.2 2.4 12 3.8C12.8 2.4 14.4 2 15.2 3.7C16.2 6.1 13 9.1 12 10.5Z"/>').join('');
    return '<svg class="ico rank-clover" aria-hidden="true" viewBox="0 0 24 24" fill="'+(tier?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(tier?'.45':'1.35')+'">'+petals+'<path d="M12 12q.3 6-3 10" fill="none" stroke-width="1.7" stroke-linecap="round"/></svg>';
}
const modeIcons={
    'arena-ataque':'swords','arena-defensa':'shield',historia:'book','jefes-historia':'skull',
    bosque:'trees',patrulla:'footprints','equipo-avanzado':'anvil',memorias:'hourglass',
    ilusiones:'venetian-mask','evento-noelle':'droplets','jefe-diario':'calendar-clock'
};
const dungeonIcons={equipo:'shirt',distrito:'castle',caverna:'snowflake'};
const attrIcons=new Map(members.filter(m=>m.icono_afinidad).map(m=>[m.afinidad,m.icono_afinidad]));
function modeSymbol(id){
    if(modeIcons[id])return filterGlyph(modeIcons[id]);
    const [family,suffix]=String(id).split('-');
    const attr=attrIcons.get(({poder:'Poder',tecnica:'Técnica',sentido:'Sentido'})[suffix]);
    if(!dungeonIcons[family]||!attr)return filterGlyph('map');
    return '<span class="mode-emblem">'+filterGlyph(dungeonIcons[family])+'<img alt="" src="'+esc(attr)+'"></span>';
}
const filterKinds={
    modo:'map',rareza:'star',tier:'ranking',atributo:'gem',afinidad:'gem',rol:'shield',build:'box',
    enfoque:'swords','perfil-farmeo':'swords','set-farmeo':'layers','zona-farmeo':'dungeon',
    hasta:'portal',min:'star',orden:'sort','grado-pieza':'star','mejora-pieza':'anvil',
    'etapa-stats':'ranking','accion-kit':'book','nivel-kit':'stairs','nivel-modificada':'stairs',
    'nivel-carta':'stairs','carta-build':'card','coste-perfil':'layers'
};
function filterSymbol(name,id){
    if(name==='set-farmeo' && id)return iconoSet(id);
    if(name==='accion-kit'){
        const a=mage.get(splitRoute().parts[1])?.ficha?.acciones[id];
        if(a && iconoAccion(a))return iconoAccion(a);
    }
    if(name==='modo')return modeSymbol(id);
    if(name==='talentos')return modeSymbol(modosDeTalento[id]);
    if(name==='orden'&&id==='altura')return filterGlyph('portal');
    if(name==='tier')return '<span class="tier-emblem">'+tierMark(id)+'</span>';
    if(name==='min'&&id==='R')return filterGlyph('layers');
    if((name==='grado-pieza'||name==='min')&&(id==='UR'||id==='LR')){
        return '<img class="filter-art" alt="" src="assets/rarezas/'+id+'.png">';
    }
    if(name==='mejora-pieza'&&Number(id)>0){
        const stone=Math.ceil(Number(id)/4);
        return '<img class="filter-art upgrade-stone" alt="" src="assets/equipamiento/piedra-mejora-'+stone+'.webp">';
    }
    if(name==='rol'&&id){
        if(id==='Sin verificar')return filterGlyph('circle-help');
        const {q}=splitRoute(),attr=q.get('atributo')||q.get('afinidad');
        const badge=members.find(m=>m.rol===id&&m.icono_rol&&m.afinidad===(attr||'Poder'))?.icono_rol;
        if(badge)return '<img class="filter-art role-emblem'+(attr?'':' neutral')+'" alt="" src="'+esc(badge)+'">';
    }
    const attribute=name==='zona-farmeo'?mazmorras[id]?.atributo:id;
    const image=['afinidad','atributo','zona-farmeo'].includes(name)?members.find(m=>m.afinidad===attribute)?.icono_afinidad:
        ['rareza','grado-pieza','min'].includes(name)?members.find(m=>m.rareza===id)?.icono_rareza:null;
    if(image)return '<img class="filter-art" alt="" src="'+esc(image)+'">';
    let key=filterKinds[name]||'sliders';
    if(name==='build')key=id==='1'?'shirt':'users-round';
    if((name==='enfoque'||name==='perfil-farmeo')&&id==='pve')key='map';
    return filterGlyph(key);
}
const richSelect=CSS.supports('appearance','base-select');
function select(name,label,options,current,all){
    const opts=all?[['',all],...options]:options;
    const chosen=opts.find(([id])=>String(id)===String(current??''))||opts[0];
    const entries=opts.map(([id,title])=>{
        const symbol=richSelect?'<span class="option-symbol" aria-hidden="true">'+filterSymbol(name,id)+'</span>':'';
        return '<option value="'+esc(id)+'"'+(id===chosen?.[0]?' selected':'')+'>'+symbol+esc(title)+'</option>';
    }).join('');
    return '<label class="field"><span>'+esc(label)+'</span><span class="filter-control"><span class="current-symbol" aria-hidden="true">'+filterSymbol(name,chosen?.[0])+'</span>'+
        '<select aria-label="'+esc(label)+'" name="'+esc(name)+'">'+entries+'</select></span></label>';
}
const chooseMode=id=>select('modo','Modo de juego',modes.map(m=>[m.id,m.nombre]),id);
const share=()=>'<button class="share" type="button" data-share>Copiar enlace</button><span class="shareresult" role="status"></span>';
const back=()=>'<button class="back" data-back>← Volver</button>';
function sectionTitle(t,info=''){return '<div class="sectiontitle"><h2>'+t+'</h2>'+info+'</div>'}
function kickerline(s){return '<span class="metaline">'+esc(s)+'</span>'}
function searchField(value=''){
    return '<label class="field" for="buscar-personaje"><span>Buscar personaje</span><span class="searchbox">'+icon('search')+'<input type="search" autocomplete="off" id="buscar-personaje" name="buscar" value="'+esc(value)+'" placeholder="Nombre o variante, p. ej. Yami"></span></label>';
}
function matches(m,search){
    const key=norm([m.nombre,m.variante,m.variante_es,variant(m),color(m),m.afinidad,m.rareza].join(' '));
    return norm(search.trim()).split(/\s+/).every(s=>key.includes(s));
}
function quickHits(search,mode){
    if(!search.trim())return '';
    const found=members.filter(m=>matches(m,search));
    return '<div class="hits"><strong>'+found.length+' coincidencia'+(found.length===1?'':'s')+'</strong>'+found.map(m=>portraitLink(m,mode,m.afinidad)).join('')+(found.length?'':'<p>Prueba con otro nombre o variante.</p>')+'</div>';
}
function home(mode,q){
    const team=teams.find(t=>t.modo===mode.id);
    const top=rows.filter(r=>r['Lámina']===mode.id&&r.Tier==='S');
    const display=top.slice(0,3);
    return '<section class="hero"><div class="orbits" aria-hidden="true"></div><div class="hero-text"><h1>Black Clover<span>Undead</span></h1><p>Guías del clan <b> / </b><i>by omek</i></p></div><a href="'+charLink('100501',mode.id)+'" class="hero-art" aria-label="Ver la ficha de Yami capitán rojo"><img src="assets/yami-sukehiro-1.png" alt=""><span>Yami Sukehiro · Capitán rojo ↗</span></a></section>'+
    '<section class="finder" aria-label="Consulta rápida"><div>'+searchField(q.get('buscar')||'')+'<div id="hits" aria-live="polite">'+quickHits(q.get('buscar')||'',mode.id)+'</div></div>'+chooseMode(mode.id)+'</section>'+
    '<div class="homegrid"><section>'+sectionTitle('Tier list',kickerline(mode.nombre))+'<div class="toprows">'+display.map(r=>'<div class="toprow">'+grade('S')+portraitLink(mage.get(r.ID),mode.id)+role(mage.get(r.ID))+'</div>').join('')+(display.length?'':'<p>Este modo no tiene variantes de tier S.</p>')+'</div>'+button(modeLink('tiers',mode.id),'Ver clasificación','textlink')+'</section>'+
    '<section>'+sectionTitle('Equipo recomendado',icon('swords'))+'<p class="goal">'+inline(team.objetivo)+'</p><div class="squadstrip">'+team.titulares.map(x=>{const m=mage.get(x.id);return '<a href="'+charLink(m.id,mode.id)+'">'+face(m)+'<strong>'+esc(m.nombre.split(' ')[0])+'</strong><small>'+esc(clean(m.rol))+'</small></a>'}).join('')+'</div>'+button(modeLink('equipos',mode.id),'Ver equipo y sustitutos','textlink')+'</section></div>'+
    '<section class="featured">'+sectionTitle('Builds de lanzamiento',button('#plantel?build=1','Ver las 28 builds','textlink'))+'<div class="featuregrid">'+[['100502','academy-yami-1'],['103202','academy-mimosa-1'],['100102','academy-asta-0']].map(([id,art])=>{const m=mage.get(id);return '<a class="feature '+color(m)+'" href="'+charLink(id,mode.id)+'"><div><small>'+esc(m.afinidad)+' · '+esc(m.rareza)+'</small><h3>'+esc(m.nombre.split(' ')[0])+'</h3><span>'+esc(variant(m))+' ↗</span></div><img loading="lazy" src="assets/'+art+'.png" alt=""></a>'}).join('')+'</div></section>';
}
function filasDeTier(mode,q){
    const buscar=q.get('buscar')||'', tier=q.get('tier'), rol=q.get('rol'), atributo=q.get('afinidad');
    return rows.filter(r=>{
        if(r['Lámina']!==mode.id || (tier && r.Tier!==tier))return false;
        const m=mage.get(r.ID);
        return (!rol || clean(m.rol)===rol) && (!atributo || m.afinidad===atributo) && (!buscar || matches(m,buscar));
    });
}
function listaDeTier(filtered,mode){
    return filtered.length?'<div class="ranklabels" aria-hidden="true"><span>Tier</span><span>Personaje y variante</span><span>Rol y atributo</span><span>Motivo del puesto</span></div><div class="ranking">'+groupOrder.map(g=>filtered.filter(r=>r.Tier===g).map(r=>{const m=mage.get(r.ID);return '<article class="rankrow">'+grade(g,true)+portraitLink(m,mode.id)+role(m)+'<p>'+inline(r['Motivo del puesto'])+'</p></article>'}).join('')).join('')+'</div>':'<p>Sin coincidencias. Prueba con otro nombre o cambia los filtros. '+button(modeLink('tiers',mode.id),'Limpiar filtros','textlink')+'</p>';
}
function recuentoTier(total){
    return total+' de '+members.length+' variantes';
}
function tiers(mode,q){
    const filtered=filasDeTier(mode,q);
    const extra=q.get('tier')||q.get('rol')||q.get('afinidad');
    return '<header class="pagetop"><h1>Tier lists</h1>'+button(modeLink('equipos',mode.id),'Equipo de este modo')+'</header><p class="intro">Clasificación provisional del 28 nov 2026. Una copia base, cero duplicados y sin carta propia.</p><div class="filters tier-filters">'+searchField(q.get('buscar')||'')+chooseMode(mode.id)+'<button type="button" class="filterswitch" aria-controls="extra" aria-expanded="'+Boolean(extra)+'">'+filterGlyph('sliders')+'Filtros'+(extra?' activos':'')+'</button><div id="extra" class="morefilters '+(extra?'open':'')+'">'+select('tier','Tier',groupOrder.map(g=>[g,clean(g)]),q.get('tier'),'Todos')+select('afinidad','Atributo',['Poder','Técnica','Sentido'].map(v=>[v,v]),q.get('afinidad'),'Todos')+select('rol','Rol',unique(members.map(m=>clean(m.rol))).sort().map(v=>[v,v]),q.get('rol'),'Todos')+'</div></div>'+
    sectionTitle(esc(mode.nombre),'<div class="headtools"><span class="metaline" id="tier-count" role="status" aria-atomic="true">'+recuentoTier(filtered.length)+'</span>'+share()+'</div>')+'<p class="intro">'+esc(rows.find(r=>r['Lámina']===mode.id)['Criterio de modo'])+'</p>'+
    '<div id="tier-results">'+listaDeTier(filtered,mode)+'</div>'+
    plates(mode.tier_png.map((path,i)=>zoom(path,mode.nombre+' · página '+(i+1))));
}
function plates(items){return '<section class="plates">'+sectionTitle('Láminas originales')+'<div>'+items.join('')+'</div></section>'}
function equipment(mode,q){
    const original=teams.find(x=>x.modo===mode.id);
    const elegidos=alineacion(original,q.get('grupo')),orden=ordenFormacion(q.get('orden'));
    const ids=orden.map(i=>elegidos[i]),grupo=ids.map(id=>mage.get(id));
    const t={...original,titulares:orden.map(i=>original.titulares[i])};
    const personalizada=ids.some((id,i)=>id!==original.titulares[i].id);
    const sugerencia=q.get('consejo')==='1'?recomendarParejas(grupo,mode.id):null;
    const conInforme=sugerencia?.indices.every((v,i)=>v===i);
    const tarjetas=grupo.map((m,i)=>{
        const plaza=t.titulares[i];
        const motivo=personalizada?'':('<p>'+inline(plaza.motivo)+'</p>');
        return '<article>'+cabeceraPlaza(grupo,i)+portraitLink(m,mode.id)+role(m)+motivo+selectorPlaza(t,ids,i)+'</article>';
    }).join('');
    const estrategia=personalizada?planFormacion(grupo,mode.id,conInforme):'<p>'+inline(t.como_jugar)+'</p>'+(!conInforme&&tacticasPareja[mode.id].portada?consejoEquipo(mode.id):'');
    const evidencia='<details><summary>'+(personalizada?'Equipo recomendado · ':'')+esc(t.tipo_evidencia)+'</summary><p>'+inline(t.evidencia)+'</p>'+source(t.fuente_equipos,'Composiciones de referencia')+'</details>';
    const herramientas='<div class="headtools"><button type="button" class="alinear recomendar" data-recomendar>Recomendar orden</button>'+(personalizada?'<button type="button" class="alinear" data-restaurar>Restaurar titulares</button>':kickerline('Base · 28 nov 2026'))+share()+'</div>';
    return '<header class="pagetop"><h1>Equipos</h1>'+button(modeLink('tiers',mode.id),'Tier list del modo')+'</header><div class="singlefilter">'+chooseMode(mode.id)+'</div>'+
        sectionTitle(esc(mode.nombre),herramientas)+'<p class="intro">'+(personalizada?esc(contextoFormacion(mode.id)):inline(t.objetivo))+'</p><div class="lineup">'+tarjetas+'</div>'+accesosPareja(grupo)+'<span class="aviso-equipo" role="status"></span>'+
        (conInforme?informeOrden(sugerencia,mode.id):'')+
        '<div class="twocol"><section>'+sectionTitle('Cómo jugarlo')+estrategia+combinadosEquipo(grupo,mode.id,personalizada||conInforme)+evidencia+'</section><section>'+sectionTitle('Sustitutos')+
        (personalizada?'':'<p>'+inline(t.ajuste)+'</p>')+sustitutosEquipo(t,mode.id,ids,personalizada)+'</section></div>'+
        '<p class="caption">Los relevos se proponen a partir del kit de cada variante con una copia base, cero duplicados y sin carta propia. Las estadísticas de beta corresponden al equipo y a las inversiones observadas.</p>'+
        source(t.fuente_modo,'Reglas y acceso al modo')+(mazmorras[mode.id]?'<p>'+button(rutaFarmeo(mode.id),'Consultar pisos y botín','textlink')+'</p>':'')+plates([zoom(t.imagen,'Formación original · '+mode.nombre)]);
}
const puntuacion={S:4,A:3,B:2,C:1,D:0};
const tierGlobal=new Map(members.map(m=>{
    const all=rows.filter(r=>r.ID===m.id);
    if(all.length!==modes.length || all.some(r=>!(r.Tier in puntuacion)))return [m.id,'?'];
    const media=grupo=>grupo.reduce((total,r)=>total+puntuacion[r.Tier],0)/grupo.length;
    const arena=all.filter(r=>r['Lámina'].startsWith('arena-'));
    const pve=all.filter(r=>!r['Lámina'].startsWith('arena-'));
    return [m.id,['D','C','B','A','S'][Math.round((media(arena)+media(pve))/2)]];
}));
function rosterMatches(q){
    return members.filter(m=>matches(m,q.get('buscar')||'')&&(!q.get('build')||m.build)&&
        (!q.get('rareza')||q.get('rareza')===m.rareza)&&(!q.get('atributo')||q.get('atributo')===m.afinidad)&&
        (!q.get('rol')||q.get('rol')===clean(m.rol))&&(!q.get('tier')||q.get('tier')===tierGlobal.get(m.id)))
        .sort((a,b)=>groupOrder.indexOf(tierGlobal.get(a.id))-groupOrder.indexOf(tierGlobal.get(b.id))||a.nombre.localeCompare(b.nombre,'es'));
}
const opciones=xs=>xs.map(x=>[x,x]);
function roster(q){
    return '<header class="pagetop"><h1>Personajes</h1>'+kickerline('Plantel de apertura')+'</header><div class="filters rosterfilters">'+searchField(q.get('buscar')||'')+
    select('rareza','Rareza',opciones(['SSR','SR','R']),q.get('rareza'),'Todas')+
    select('atributo','Atributo',opciones(['Poder','Técnica','Sentido']),q.get('atributo'),'Todos')+
    select('tier','Tier general',groupOrder.map(g=>[g,clean(g)]),q.get('tier'),'Todos')+
    select('rol','Rol',opciones(unique(members.map(m=>clean(m.rol))).sort()),q.get('rol'),'Todos')+
    select('build','Equipamiento',[['1','Con build']],q.get('build'),'Todos')+
    '</div><details class="method"><summary>Cómo se calcula el tier general</summary><p>Es una valoración provisional del clan con una copia base, sin duplicados ni carta propia. Arena pesa un 50 % (ataque y defensa a partes iguales) y el PvE otro 50 % (media de sus 18 modos). Convertimos S, A, B, C y D en 4, 3, 2, 1 y 0 puntos y redondeamos al tier más próximo. Un empate entre dos tiers se resuelve a favor del superior. Si falta una evaluación, el general queda sin verificar.</p></details><div id="rosterlist" aria-live="polite">'+rosterList(rosterMatches(q))+'</div>';
}
function rosterList(list){
    return '<div class="rostersummary"><span class="metaline">'+list.length+' de '+members.length+' variantes</span>'+(splitRoute().q.size?'<a class="textlink" href="#plantel">Limpiar filtros</a>':'')+'</div>'+
    (list.length?'<div class="directory">'+list.map(m=>'<article>'+portraitLink(m,baseMode,m.rareza)+'<div class="overall"><small>Tier general</small>'+grade(tierGlobal.get(m.id),true)+'</div>'+role(m)+'</article>').join('')+'</div>':'<p>Ninguna variante coincide con esta búsqueda. Prueba con otro nombre o quita algún filtro.</p>');
}

function stats(s){
    const swaps=[[/ATQ o ATQ mágico|ATQ o mágico/gi,'ATK o MATK'],[/ATQ mágico|ataque mágico/gi,'MATK'],[/\bATQ\b/g,'ATK'],[/\bPV\b/g,'HP'],[/RES al crítico|resistencia al crítico/gi,'CRIT RES'],[/probabilidad crítica|prob\. crítica/gi,'CRIT Rate'],[/daño crítico/gi,'CRIT DMG'],[/mejor % de ataque/gi,'ATK % o MATK %'],[/velocidad/gi,'SPD'],[/precisión/gi,'ACC'],[/penetración/gi,'PEN']];
    return swaps.reduce((t,[pattern,v])=>t.replace(pattern,v),String(s??''));
}
function resumenSets(piezas){
    const grupos=new Map();
    for(const p of piezas){
        const set=p.libre?null:p.set;
        grupos.set(set,(grupos.get(set)||0)+1);
    }
    return Array.from(grupos,([set,n])=>set?n+' × '+nombreSet(set,'LR'):n+(n===1?' pieza libre':' piezas libres')).join(' + ');
}
function progresionEquipo(b){
    const rec=b.final.recomendada;
    function paso(etapa,titulo){
        const plan=buildDeModo(b,b.enfoque,etapa);
        const piezas=resumenSets(plan.piezas);
        const enlace=plan.etapa===b.etapa?'<small>En pantalla</small>':'<a href="'+esc(withQuery({enfoque:b.enfoque,etapa,comparar:null}))+'">Ver tablero</a>';
        return '<p><b>'+titulo+' · '+plan.piezas.length+' piezas</b> · '+enlace+'<br>'+piezas+'</p>';
    }
    return '<details class="progresion-equipo"><summary>Build inicial y mejoras posteriores · '+b.clave+'</summary>'+
        paso('inicial','Inicio')+
        (rec==='superior'?'':paso('superior','Paso opcional'))+
        paso(rec,'Objetivo recomendado')+
        '<p>'+(rec==='superior'?'Mantén este tablero mientras siga cumpliendo su función. Añadir piezas puede costarte un bono de set.':'Puedes saltarte el paso intermedio si ya tienes las piezas del objetivo. En los huecos libres importa la forma y la estadística principal. El set es libre.')+'</p>'+
        (b.final.planes[rec]?'<p>'+textoConSets(b.final.planes[rec].motivo)+'</p>':'')+
        '<p>'+textoConSets(b.final.uso)+'</p>'+
        '<small>Referencias de la guía inicial · '+source(b.fuente_build,'Hideout Gacha')+(b.paginas_pdf.length?' · Arise, p. '+b.paginas_pdf.join(', '):'')+'. La lámina histórica muestra la versión inicial de seis piezas.</small></details>';
}
function buildView(b,m,mode){
    const q=splitRoute().q;
    const enfoque=enfoqueFicha(mode);
    if(!b)return sectionTitle('Equipamiento',select('enfoque','Build para',[['pvp','PvP · Arena'],['pve','PvE']],enfoque))+accesoriosPerfil(m,enfoque)+'<p>El tablero de equipo de esta variante sigue pendiente.</p>';
    if(['100502','123401'].includes(b.id)){
        const mars=b.id==='123401',modo=mars?enfoque:'pve',etapa=mars?'siete':'ocho';
        const fija=buildDeModo(b,modo,etapa);
        const control=mars?select('enfoque','Build para',[['pvp','PvP · Arena'],['pve','PvE']],modo):'';
        return '<section>'+sectionTitle(mars?'Build de resistencia · 7 piezas':'Build universal · 8 piezas',control)+
            '<div class="gear-sheet" data-build="'+b.id+'" data-enfoque="'+modo+'" data-etapa="'+etapa+'">'+equipoBuild(fija,'LR',12)+'</div>'+cartaDestacada(b)+'</section>';
    }
    const variante=buildDeModo(b,enfoque,q.get('etapa')),ajuste=b.ajustes[enfoque==='pvp'?'Arena':'PvE'];
    const control='<div class="build-controls">'+select('enfoque','Build para',[['pvp','PvP · Arena'],['pve','PvE']],enfoque)+selectorEtapa(variante)+'</div>';
    if(b.id==='123601'){
        const principal=variante.etapa==='perjuicios';
        return '<section>'+sectionTitle(principal?'Build de perjuicios · 7 piezas':'Build defensiva · 7 piezas',control)+
            '<div class="build-brief">'+textoConSets(variante.avanzado.motivo)+'</div>'+
            '<div class="gear-sheet" data-build="123601" data-enfoque="'+enfoque+'" data-etapa="'+variante.etapa+'">'+equipoBuild(variante)+'</div>'+cartaDestacada(variante)+'</section>';
    }
    return '<section>'+sectionTitle('Tablero de '+variante.piezas.length+' piezas',control)+
        '<div class="build-brief">'+(esYamiEstudiado(b.id)?(enfoque==='pve'?'Para farmear, usa Resolute Judge. Prueba Chilling Breath si ya haces críticos casi siempre o el rival tiene mucha DEF. ':'Si necesitas actuar antes o sobrevivir, prioriza ese objetivo. ')+'<a href="'+esc(withQuery({vista:'calculos',prueba:enfoque==='pvp'?'Arena':'Oleadas'}))+'">Comparar Chilling Breath y Resolute Judge con mis stats →</a>':(variante.etapa==='rescate'?'Para recuperar a un aliado caído. ':b.id==='103202'?'<a href="'+esc(withQuery({etapa:'rescate'}))+'">Probar rescate con Flourishing Green</a> · ':'')+'<a href="'+esc(withQuery({vista:'calculos'}))+'">Comparar 7 y 8 piezas en Cálculos →</a>')+'</div>'+
        '<div class="gear-sheet" data-build="'+esc(b.id)+'" data-enfoque="'+enfoque+'">'+equipoBuild(variante)+'</div>'+cartaDestacada(b)+
        (variante.completo?'<details><summary>Qué cambia entre Arena y PvE</summary>'+['Arena','PvE'].map(k=>{const f=b.finales[k],r=f.recomendada,v=f.planes[r]||b.superior[k];return '<p><b>'+k+' · '+v.piezas.length+' piezas</b> · '+textoConSets(f.uso)+'</p>';}).join('')+'</details>':        '<section class="mode-advice"><h3>Cuándo usar esta configuración</h3><p>'+textoConSets(ajuste.cuando)+'</p></section>'+
        '<details><summary>Comparar los ajustes de PvP y PvE</summary><div class="twocol adjustments">'+Object.entries(b.ajustes).map(([k,a])=>'<section><h3>'+esc(k)+'</h3><p>'+resumenSets(variante.avanzado?b.superior[k].piezas:b.piezasModo[k])+'</p><p>'+textoConSets(variante.avanzado?b.superior[k].motivo:a.cuando)+'</p><p>'+textoConSets(a.prioridad)+'</p></section>').join('')+'</div></details>')+
        (variante.avanzado?criterioEspecial(b):'')+
        progresionEquipo(variante)+zoom(b.imagen,'Ver lámina original de 6 piezas')+'</section>';
}
function character(m,mode,vista){
    const all=rows.filter(r=>r.ID===m.id),r=all.find(r=>r['Lámina']===mode.id),b=builds.find(v=>v.id===m.id);
    const withTeam=teams.filter(t=>t.titulares.some(x=>x.id===m.id)||t.sustitutos.includes(m.id));
    const contexto='<details class="profile-mode"'+(matchMedia('(min-width: 721px)').matches?' open':'')+'><summary>'+grade(r.Tier)+'<strong>'+esc(mode.nombre)+'</strong></summary><p>'+inline(r['Motivo del puesto'])+'</p></details>';
    const cabecera='<div class="profile-tools">'+back()+'<div>'+share()+'</div></div><header class="profile">'+face(m)+'<div><h1>'+esc(m.nombre)+'</h1><p>'+esc(variant(m))+' · '+esc(m.rareza)+'</p><div class="profile-meta">'+role(m)+'<span class="profile-grade">Tier general '+grade(tierGlobal.get(m.id))+'</span></div></div>'+contexto+'</header>';
    const inversion='<section id="bloque-inversion">'+sectionTitle('Tier e inversión')+'<div class="decision"><div>'+chooseMode(mode.id)+'</div><div>'+grade(r.Tier)+' <strong>'+esc(mode.nombre)+'</strong><p>'+inline(r['Motivo del puesto'])+'</p></div></div>'+
    '<div class="twocol"><section><h3>Duplicados</h3><p class="strong">'+esc(clean(r['Dupes necesarios']))+'</p><p>'+inline(r['Cuándo invertir en dupes'])+'</p><p>'+inline(r['Cuándo parar con los dupes'])+'</p><details><summary>Mejoras a +2 y +5</summary><p><b>+2</b> '+inline(r['Primer hito +2'])+'</p><p><b>+5</b> '+inline(r['Pasiva +5'])+'</p></details></section><section><h3>Carta propia</h3><p class="strong">'+esc(clean(m.carta))+'</p><p>'+esc(clean(r['Carta propia']))+' en '+esc(mode.nombre)+'.</p><p data-efectos>'+inline(r['Pasiva primera copia'])+'</p><details><summary>Habilidad con la primera copia</summary><p data-efectos>'+inline(r['Habilidad con carta a nivel 1'])+'</p></details>'+source(m.fuente_carta,'Ficha de la carta')+'</section></div>'+
    '<details><summary>Clasificación en los 20 modos</summary><div class="tiermodes">'+all.map(x=>'<a href="'+charLink(m.id,x['Lámina'])+'&amp;vista=inversion">'+grade(x.Tier)+esc(modeBy(x['Lámina']).nombre)+'</a>').join('')+'</div></details><p class="caption">Clasificación provisional al 28 nov 2026. Una copia base, sin duplicados ni carta propia.</p></section>';
    const equipos='<section id="bloque-equipos">'+sectionTitle('Equipos de '+esc(m.nombre.split(' ')[0]))+(withTeam.length?'<div class="teamlinks">'+withTeam.map(t=>'<a href="'+modeLink('equipos',t.modo)+'"><strong>'+esc(t.nombre)+'</strong><span>'+ (t.sustitutos.includes(m.id)?'Sustituto':'Titular')+' →</span></a>').join('')+'</div>':'<p>Sin formación recomendada en esta edición.</p>')+'</section>';
    const origen='<details><summary>Obtención y fuentes</summary><p>'+esc(m.obtencion)+'</p><p>'+esc(m.evidencia_rol)+'</p>'+source(m.fuente_rol,'Evidencia de rol')+' '+source(m.fuente_obtencion,'Obtención')+' '+source(r['Fuente kit'],'Kit de referencia')+(m.kit_catalogo?' <a href="catalogo.html#'+esc(m.kit_catalogo.split('#')[1])+'">Catálogo de habilidades →</a>':'')+'</details>';
    const paneles=[
        ['build','Equipamiento',buildView(b,m,mode)],['calculos','Cálculos',panelCalculos(m,b,vista)],['kit','Habilidades',habilidades(m,r)],['cartas','Cartas',cartas(m,r,b,splitRoute().q.get('carta'))],
        ['talentos','Talentos',talentosPerfil(m,mode)],['stats','Estadísticas',estadisticas(m)],['progreso','Progresión',progresionPerfil(m)],
        ['inversion','Tier e inversión',inversion+origen],['equipos','Equipos ('+withTeam.length+')',equipos]
    ];
    const actual=paneles.some(([id])=>id===vista)?vista:b?'build':m.ficha?'kit':'inversion';
    return cabecera+pestanasPerfil(paneles,actual);
}
function editorialNotes(){
    const availability=guide['Qué acredita el plantel'].split('\n').filter(l=>/^\|/.test(l)).slice(2);
    return '<details><summary>Vías de obtención y discrepancias</summary>'+availability.map(line=>{
        const [route,evidence,decision]=line.slice(1,-1).split('|').map(s=>s.trim());
        return '<h3>'+esc(route)+'</h3><p>'+inline(decision)+'</p><p>'+inline(evidence)+'</p>';
    }).join('')+'</details><details><summary>Qué se observó en la beta</summary>'+guide['Qué se observó y qué sigue abierto'].trim().split(/\n\s*\n/).map(s=>'<p>'+inline(s)+'</p>').join('')+'</details>';
}
function recompensasLanzamiento(){
    const lotes=[
        ['Al crear la cuenta','200 tickets de invocación de vínculo y 10.000 cristales negros. También recibes 100 fragmentos de voluntad, 100 cristales de voluntad, 100 esquirlas de voluntad y 20 cajas de aguante raras.','cuenta'],
        ['Si se alcanzan 500 descargas en LDPlayer','El hito colectivo añade 200 tickets de vínculo, 5.000 cristales negros, un selector de mago SSR, un selector de carta SSR y una caja de selección de accesorio LR normal.','ldplayer'],
        ['Si participaste en la beta','Suma 200 tickets de vínculo, 5 piezas de mago versátiles y 5 páginas de mejora de habilidad SSR.','beta']
    ];
    const filas=[['Solo creación de cuenta',200,'10.000'],['Cuenta + beta',400,'10.000'],['Cuenta + hito LDPlayer',400,'15.000'],['Cuenta + beta + hito LDPlayer',600,'15.000']];
    return '<h3>Qué recibe tu cuenta</h3><table class="launch-rewards"><caption>Total de tickets de vínculo y cristales negros al sumar los lotes</caption><thead><tr><th scope="col">Lotes que recibes</th><th scope="col">Tickets</th><th scope="col">Cristales negros</th></tr></thead><tbody>'+
        filas.map(([lote,tickets,cristales])=>'<tr><th scope="row">'+lote+'</th><td>'+tickets+'</td><td>'+cristales+'</td></tr>').join('')+'</tbody></table>'+
        '<details class="reward-breakdown"><summary>Contenido de cada lote y anuncios originales</summary>'+
        lotes.map(([nombre,contenido,imagen])=>'<h4>'+nombre+'</h4><p>'+contenido+'</p>'+
            (imagen==='ldplayer'?'<p><strong>Extra de acceso anticipado.</strong> Si se cumple el hito y además tienes acceso anticipado, se añaden 2 piezas de mago versátiles SSR, 2 páginas de mejora de habilidad SSR y un cofre de selección de equipo LR. Con los tres lotes y este extra, sumas 7 piezas versátiles y 7 páginas de mejora SSR.</p>':'')+
            zoom('assets/lanzamiento/'+imagen+'.png','Ver anuncio · '+nombre)).join('')+'</details>';
}
function planLanzamiento(){
    const inv='https://www.hideoutgacha.com/games/black-clover-m/summon-guide';
    return sectionTitle('Qué hacer al abrir el servidor')+
        '<p>La apertura pública está prevista para el jueves 3 de diciembre a las <strong>16:00 en la España peninsular</strong> (15:00 UTC). '+source('https://play.blackcloverundead.monster/','Calendario del proyecto')+'</p>'+
        recompensasLanzamiento()+'<h3>Antes de gastar tickets</h3><p>Al terminar el capítulo 1, busca a <strong>Lotus</strong> en la selectiva gratuita. Puedes repetir la tanda hasta 300 veces antes de aceptarla. Elige a Mars si ya tienes control y necesitas protección. En el estándar, fija el deseo antes de usar la gratuita diaria. '+source(inv,'Selectiva y deseo')+'</p>'+
        '<p>Si se alcanza el hito, revisa los dos selectores SSR antes de tirar. Espera al resultado de la selectiva del capítulo 1 para evitar duplicados. Si el selector de mago incluye tu objetivo, consíguelo ahí y guarda los tickets. El anuncio no detalla qué magos o cartas se podrán elegir.</p>'+
        '<div class="banner-pair"><article><small>01-A · Clover Academy</small><h3>Hasta una rotación para ampliar el plantel</h3><p>Mimosa cura y revive en PvE, Yami Academy azul silencia y quita SP en Arena, y Asta destaca contra jefes. Con 400 o 600 tickets, empezaría aquí si al menos dos de ellos todavía te sirven. Cada uno tiene un 0,5 % por tirada ordinaria. En la tirada 200 recibes uno de los tres al azar, que puede ser repetido.</p><p>Si la Puerta te permite elegir después de tirar, comprueba sus retratos y completa la pareja que te falta. Por ejemplo, si sale Yami azul, elige a Mimosa. Detente cuando tengas cubiertos tus objetivos entre banner y Puerta, o al llegar a 200. Si solo te interesa Mimosa y ya puedes elegirla, usa la Puerta y guarda esos tickets.</p></article>'+
        '<article><small>01-B · Yami capitán rojo</small><h3>Primera copia para limpiar oleadas</h3><p>Si quieres usarlo como atacante principal, reserva hasta <strong>200 menos el contador del 01-B</strong>. Tiene un 1,5 % por tirada ordinaria y la tirada 200 de este banner lo garantiza. Reclama la barra al llegar a 100. Para en cuanto salga Yami, también si llega con esa recompensa.</p><p>Si Gauche ya limpia bien y Yami solo te apetece, elegiría entre ahorrar o probar 30 tiradas como máximo. Desde cero, con tiradas independientes al 1,5 %, son aproximadamente un 36,5 % de conseguir al menos una copia. Fija el límite antes de empezar.</p></article></div>'+
        '<h3>Cómo repartir los tickets</h3><table class="launch-rewards"><caption>Plan para Arena y PvE con los contadores a cero, si ambos banners aceptan los tickets de vínculo</caption><thead><tr><th scope="col">Saldo</th><th scope="col">01-A · Academy</th><th scope="col">01-B · Yami rojo</th></tr></thead><tbody>'+
        '<tr><th scope="row">200</th><td>0 si la Puerta da a Mimosa</td><td>Hasta 200 si necesitas daño en área</td></tr>'+
        '<tr><th scope="row">400</th><td>Hasta 200 si hay dos objetivos útiles</td><td>Reserva hasta 200 si quieres su primera copia</td></tr>'+
        '<tr><th scope="row">600</th><td>Hasta 200</td><td>Hasta 200. Guarda al menos 200 tickets</td></tr></tbody></table>'+
        '<p>Si solo tienes 200, la Puerta no cubre tu objetivo y priorizas a los Academy, dedicaría hasta 200 al 01-A y 0 al 01-B. Repartir 100 y 100 deja las dos garantías a medias. Con los tres lotes, incluso agotando ambas rotaciones conservarías 200 tickets y los 15.000 cristales. '+source(inv,'Tasas, recompensas de barra y garantías')+'</p>'+
        '<details><summary>Qué puedes recibir en las tiradas 100 y 200</summary><p><strong>En la 100, reclama la barra.</strong> En el 01-A y el 01-B, la recompensa tiene un 30 % de dar un mago destacado, un 20 % de dar una carta destacada y un 50 % de dar otro SSR. En el 01-B, ese 30 % corresponde a Yami capitán rojo.</p><p><strong>En la 200, manda el banner.</strong> Academy entrega uno de sus tres magos al azar. El de Yami entrega al capitán rojo. Cada banner lleva su propia cuenta y conseguir al destacado antes de tiempo conserva el contador. '+source(inv,'Recompensas por banner')+'</p></details>'+
        '<details><summary>Qué elegir en el deseo del estándar</summary><p>Antes de la gratuita diaria, marca el mago o la carta propia que buscas. La gratuita avanza el contador. Puedes cambiar el deseo sin perder progreso, incluso si ya conseguiste el anterior. La tirada 200 entrega el deseo activo. '+source(inv,'Reglas del deseo')+'</p></details>'+
        '<details><summary>Cuándo elegir y reclamar el mago de la Puerta</summary><p>Completa <i>Magic Knight Squad’s Patrol</i> en el capítulo 1 para abrir la Puerta. Al elegir tu primer estacional empieza un plazo de <strong>30 días</strong>. Completa las misiones y reclama las recompensas antes del reinicio. Los retratos disponibles en el estreno siguen sin verificar. '+source('https://www.hideoutgacha.com/games/black-clover-m/beginner-guide','Misiones y plazo de la Puerta')+'</p></details>'+
        '<details><summary>Qué canjear con las piezas de mago que te sobran</summary><p><strong>Si buscas tiradas,</strong> 10 piezas SR compran 10 tickets de vínculo. Con 25 piezas R puedes comprar otros 10. Cada canje se puede hacer una vez por semana.</p><p><strong>Si buscas un SSR,</strong> la tienda ofrece un selector de mago por 2 piezas SSR, una vez al mes. Comprueba qué magos incluye antes de entregar las piezas.</p><p><strong>Si quieres mejorar a un Academy que ya tienes,</strong> puedes cambiar 2 piezas de uno de los otros Academy por 1 suya. Por ejemplo, 2 de Asta Academy por 1 de Mimosa Academy. Solo se puede obtener una pieza de cada destinatario por cuenta. Reserva primero las que necesitas para tus propias mejoras. '+source('https://www.hideoutgacha.com/games/black-clover-m/shop-guide','Canjes de piezas y límites')+'</p></details>';
}
function guideView(){
    return '<header class="pagetop"><h1>Guías de lanzamiento</h1>'+kickerline('3 dic 2026 · previsto')+'</header><div class="reading"><section>'+planLanzamiento()+'<details><summary>Si el único obstáculo es un jefe</summary><p>Asta Academy puede ganar otro turno si abre con la especial mientras el jefe conserva al menos el 80 % de HP. Si es el único Academy que quieres, espera a comprobar primero los retratos de la Puerta.</p>'+source('https://www.hideoutgacha.com/games/black-clover-m/mages/asta-clover-academy','Especial de Asta Academy')+'</details>'+zoom('coleccion-pc/Guia-de-tiradas/Primera-eleccion.png','Ampliar primera elección')+'</section><section>'+sectionTitle('Modos y desbloqueos')+modes.map(m=>{const r=rows.find(x=>x['Lámina']===m.id);return '<details><summary>'+esc(m.nombre)+'</summary><p>'+esc(r['Criterio de modo'])+'</p>'+button(modeLink('tiers',m.id),'Ver tier list','textlink')+' '+source(r['Fuente modo'],'Fuente de acceso')+'</details>'}).join('')+'</section><section>'+sectionTitle('Disponibilidad y calendario')+'<p>El 01-A reúne a Asta, Mimosa y Yami Academy. El 01-B destaca a Yami capitán rojo. La selección de los tres Academy en la Puerta sigue pendiente de confirmación. Hideout sitúa el banner de Noelle, Gauche y Yuno Swimsuit en el día de apertura. El roadmap del proyecto sitúa esas variantes más adelante. Su disponibilidad el primer día sigue <strong>sin verificar</strong>.</p>'+zoom('assets/roadmap.jpg','Ampliar roadmap')+' '+source('https://www.hideoutgacha.com/games/black-clover-m/summon-guide','Guía de invocaciones')+editorialNotes()+'</section></div>';
}
function credits(){return '<header class="pagetop"><h1>Fuentes y créditos</h1></header><div class="reading"><h2>Edición by omek</h2><p>Guías para SUPERA TUS LIMITES. Las 44 variantes del plantel tienen vía de obtención documentada. Las 880 evaluaciones y los 20 equipos se cerraron el 28 de noviembre de 2026. Las 28 builds y la verificación de roles se revisaron el 29. El paquete se preparó el 30 de noviembre, antes del estreno previsto el 3 de diciembre.</p><h2>Lectura de las estadísticas</h2><p>ATK es ataque físico, MATK ataque mágico, HP vida y DEF defensa. CRIT Rate es probabilidad crítica, CRIT DMG daño crítico y CRIT RES resistencia al crítico. SPD mide velocidad y SP son los puntos de especial.</p><h2>Catálogo general</h2><p>Incluye 110 variantes y 146 cartas de distintas temporadas. Una entrada en el catálogo no confirma que pueda invocarse el primer día.</p>'+button('catalogo.html','Abrir catálogo de habilidades y cartas')+'<h2>Iconos de combate</h2><p>El icono del combinado y los retratos que identifican a las parejas proceden de las fichas de <a href="https://www.hideoutgacha.com/games/black-clover-m/mages">Hideout</a>. Los consejos de turno son recomendaciones editoriales a partir del kit base.</p><h2>Iconos de equipamiento</h2><p>Los 25 emblemas proceden de una captura del selector de conjuntos de Black Clover: Undead aportada por omek. El selector muestra los símbolos sin nombre. Para asociarlos hemos usado el orden de los identificadores del <a href="https://www.hideoutgacha.com/games/black-clover-m/build-planner">planificador de Hideout</a> y las capturas de piezas disponibles. Las asociaciones sin una ficha individual siguen siendo provisionales.</p><h2>Iconos de los filtros</h2><p>Los emblemas de rol y atributo proceden del catálogo del juego. Las placas de rareza de R a LR son diseños de la guía. Las piedras y sus tramos de mejora corresponden a la <a href="https://www.hideoutgacha.com/games/black-clover-m/gear-guide">guía de equipamiento de Undead</a>. Los tréboles identifican los tiers de esta guía. Los pictogramas de interfaz incluyen diseños de <a href="https://lucide.dev/icons/">Lucide</a>. <a href="assets/LICENCIA-Lucide.txt">Consultar su licencia</a>.</p><h2>Evidencia de la beta</h2><p>Valtos SR muestra el icono de Apoyo. El rol de Heath SSR consta por escrito como Debilitador. El de Yuno SSR sigue sin verificar.</p>'+source('https://www.youtube.com/watch?v=dpbogjrRLJ4&t=240s','Valtos · 4:00')+' '+source('https://www.youtube.com/watch?v=sDF5nhkTqpE&t=370s','Heath · 6:10')+' '+source('https://www.youtube.com/watch?v=sDF5nhkTqpE&t=420s','Yuno · 7:00')+'<h2>Procedencia de los recursos</h2><p>Las láminas y las insignias de rareza pertenecen a la colección editorial by omek. Los retratos, las miniaturas de las cartas y los iconos de rol, atributo y equipamiento conservan su procedencia del juego y de Hideout Gacha. Los recortes de cabecera proceden de las referencias de arte del pack. El libro Clover Arise se utilizó para contrastar colocación y nomenclatura. El pack no documenta una licencia de redistribución pública de los materiales de terceros.</p>'+source('https://gamerch.com/bclover-mobile/770258','Iconos de estados · Black Clover M (Gamerch)')+' · '+source('https://www.hideoutgacha.com/games/black-clover-m/mages','Magos de Hideout')+' '+source('https://www.hideoutgacha.com/games/black-clover-m/build-planner','Planificador de equipo')+' '+source('https://grimoiretower.weebly.com/','Grimoire Tower')+'</div>'}
function render(){
    const {parts:[page,id],q}=splitRoute();
    const mode=modeBy((page==='tiers'||page==='equipos')?id:q.get('modo'))||(page==='personaje'?modeBy('historia'):modes[0]);
    let view;
    if(page==='inicio')view=home(mode,q);
    else if(page==='tiers'&&modeBy(id))view=tiers(mode,q);
    else if(page==='equipos'&&modeBy(id))view=equipment(mode,q);
    else if(page==='farmeo')view=guiaDePisos(id,q);
    else if(page==='plantel')view=roster(q);
    else if(page==='personaje'&&mage.has(id))view=character(mage.get(id),mode,q.get('vista'));
    else if(page==='guias')view=guideView();
    else if(page==='fuentes')view=credits();
    else view='<h1>Página no encontrada</h1>'+button('#inicio','Volver a inicio');
    cerrarAyudaPieza();
    root.innerHTML=view;
    cargarCalculos();
    root.querySelectorAll('[data-efectos]').forEach(ayudasEfecto.decorar);
    const active=page==='personaje'?'plantel':page;
    document.querySelectorAll('nav a').forEach(a=>{if(a.hash.slice(1).split('/')[0]===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    document.title=(page==='inicio'?'Guías del clan':root.querySelector('h1')?.textContent||'Guías')+' · Black Clover: Undead | revival-garden-bcu';
}
function withQuery(params){
    const {parts,q}=splitRoute();for(const [k,v] of Object.entries(params)){if(v)q.set(k,v);else q.delete(k)}
    return '#'+parts.join('/')+(q.size?'?'+q:'');
}
history.scrollRestoration='manual';
function remember(){history.replaceState({...history.state,y:scrollY},'')}
function navigate(url,replace=false,keep=false){
    const y=keep?scrollY:0;remember();
    if(replace)history.replaceState({...history.state,y},'',url);else history.pushState({internal:true,y},'',url);
    render();window.scrollTo(0,y);if(!keep)root.focus({preventScroll:true});
}
document.addEventListener('click',async e=>{
    if(e.target.closest('[data-recomendar]')){aplicarOrdenSugerido();return}
    const par=e.target.closest('[data-ver-pareja]');
    if(par){
        const titulo=root.querySelector('[data-duo="'+par.dataset.verPareja+'"]');
        titulo.closest('details').open=true;
        titulo.focus({preventScroll:true});
        titulo.scrollIntoView({block:'center'});
        return;
    }
    const cambio=e.target.closest('[data-alinear],[data-restaurar]');
    if(cambio){
        cambiarPlaza(cambio,cambio.hasAttribute('data-restaurar')?null:Number(cambio.dataset.indice),cambio.dataset.alinear);
        return;
    }
    const opcion=e.target.closest('[data-elegir-extra]');
    if(opcion){
        const {q}=splitRoute(),b=buildDeRuta(q);
        const valor=opcion.dataset.elegirExtra;
        const base=!valor && planDeBuild(b,q).comparacion?.solo;
        if(valor)q.set('extra',valor);else q.delete('extra');
        const piso=valor?planDeBuild(b,q).comparacion?.compartido:base;
        navigate(rutaPersonaje(b,q,piso),false,true);
        root.querySelector('.especial-picker summary')?.focus({preventScroll:true});
        return;
    }
    const abierto=root.querySelector('.especial-picker[open]');
    if(abierto&&!abierto.contains(e.target)&&!e.target.closest('#ayuda-estado'))abierto.open=false;
    const copy=e.target.closest('[data-share]');
    if(copy){
        const status=copy.nextElementSibling;
        try{await navigator.clipboard.writeText(location.href);status.textContent='Enlace copiado.'}
        catch{const field=document.createElement('input');field.readOnly=true;field.value=location.href;field.setAttribute('aria-label','Enlace para copiar');status.replaceChildren(field);field.select()}
        return;
    }
    const filters=e.target.closest('.filterswitch');
    if(filters){const on=document.querySelector('#extra').classList.toggle('open');filters.setAttribute('aria-expanded',String(on));return}
    const tab=e.target.closest('[data-comparar-carta]')?document.getElementById('tab-cartas'):e.target.closest('.profile-tabs [role="tab"]');
    if(tab&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();activarVistaPerfil(tab);return}
    const habilidad=e.target.closest('[data-accion]');
    if(habilidad){elegirAccion(habilidad.dataset.accion);return}
    const button=e.target.closest('[data-image],[data-back]');
    if(button){
        e.preventDefault();
        if(button.hasAttribute('data-back')){if(history.state?.internal)history.back();else navigate('#plantel');return}
        const dlg=document.querySelector('dialog'),img=document.createElement('img');img.id='lamina';dlg.append(img);
        img.src=button.dataset.image;img.alt=button.dataset.title;document.querySelector('#visor-nombre').textContent=button.dataset.title;
        document.querySelector('#original').href=button.dataset.image;dlg.showModal();return;
    }
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();if(a.hash==='#contenido'){root.focus();return}
    if(a.hasAttribute('data-par')){
        if(a.hash!==location.hash)navigate(a.hash,false,true);
        root.querySelector('[data-par][aria-current]')?.focus({preventScroll:true});
        return;
    }
    if(a.hasAttribute('data-tablero-farm')){
        if(a.hash!==location.hash)navigate(a.hash,false,true);
        root.querySelector('[data-tablero-farm][aria-current]')?.focus({preventScroll:true});
        return;
    }
    if(a.matches('.board-choice')){
        if(a.hash!==location.hash)navigate(a.hash,false,true);
        root.querySelector('.board-choice[aria-current]')?.focus({preventScroll:true});
        return;
    }
    if(a.hasAttribute('data-destino')){
        if(a.hash!==location.hash)navigate(a.hash,false,true);
        const titulo=root.querySelector('.farm-stage h2');
        titulo.tabIndex=-1;titulo.focus({preventScroll:true});titulo.scrollIntoView({block:'start'});
        return;
    }
    if(a.closest('.farm-floors')){
        if(a.hash!==location.hash)navigate(a.hash,false,true);
        root.querySelector('.farm-floors [aria-current]').focus({preventScroll:true});
        return;
    }
    if(a.hash!==location.hash)navigate(a.hash);
});
document.addEventListener('keydown',e=>{
    const menu=e.target.closest('.especial-picker[open]');
    if(!menu||e.key!=='Escape'||e.defaultPrevented)return;
    menu.open=false;menu.querySelector('summary').focus({preventScroll:true});
});
root.addEventListener('focusout',e=>{
    const menu=e.target.closest('.especial-picker[open]');
    if(menu&&e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false;
});
root.addEventListener('change',e=>{
    const el=e.target;
    if(el.closest('.estudio-academia'))return;
    if(el.matches('[data-mover]')){if(el.value!=='')intercambiarPlazas(Number(el.dataset.mover),Number(el.value));return}
    if(el.matches('[data-plaza]')){cambiarPlaza(el,Number(el.dataset.plaza),el.value);return}
    if(el.matches('.filter-control select'))el.previousElementSibling.innerHTML=filterSymbol(el.name,el.value);
    if(['hasta','min','orden','set-farmeo','zona-farmeo'].includes(el.name) && splitRoute().parts[0]==='farmeo' && !buildDeRuta(splitRoute().q)){
        const {q}=splitRoute();
        const set=root.querySelector('[name=set-farmeo]').value;
        const modo=root.querySelector('[name=zona-farmeo]').value;
        if(['hasta','min','orden'].includes(el.name))q.set(el.name,el.value);
        const destino=set && el.name==='zona-farmeo'?pisosObjetivo([set],filtrosBotin(q)).find(c=>c.modo===modo):null;
        navigate(rutaFarmeo(destino?.modo||modo,set,destino?.piso.n,q),false,true);
        root.querySelector('[name="'+el.name+'"]').focus({preventScroll:true});
        return;
    }
    if(['pieza-lista','hasta','min','orden'].includes(el.name)){
        const {q}=splitRoute(),b=buildDeRuta(q);
        if(el.name==='pieza-lista'){
            const obtenidas=Array.from(root.querySelectorAll('[name=pieza-lista]:checked'),p=>p.value);
            if(obtenidas.length)q.set('tengo',obtenidas.join(','));else q.delete('tengo');
        }else if(el.value)q.set(el.name,el.value);else q.delete(el.name);
        const compartido=q.has('extra') && planDeBuild(b,q).comparacion?.compartido;
        navigate(rutaPersonaje(b,q,compartido),false,true);
        if(el.name==='pieza-lista')root.querySelector('.farm-owned').open=true;
        const controles=root.querySelectorAll('[name="'+el.name+'"]');
        Array.from(controles).find(c=>c.value===el.value)?.focus({preventScroll:true});
        return;
    }
    if(!el.matches('select'))return;
    if(el.name==='etapa' && splitRoute().parts[0]==='personaje'){
        navigate(withQuery({etapa:el.value||'inicial',comparar:null}),true,true);
        root.querySelector('[name=etapa]').focus({preventScroll:true});
        return;
    }
    if((el.name==='etapa'||el.name==='perfil-farmeo') && splitRoute().parts[0]==='farmeo'){
        const {q}=splitRoute();
        const destino=el.name==='perfil-farmeo'?cambiarBuildFarmeo(q,el.value,null):cambiarBuildFarmeo(q,buildDeRuta(q).enfoque,el.value);
        navigate(destino,false,true);
        root.querySelector('[name="'+el.name+'"]').focus({preventScroll:true});
        return;
    }
    if(el.name==='talentos'){
        const modo=modosDeTalento[el.value];
        navigate(withQuery({modo,etapa:null,comparar:null,enfoque:el.value==='arena'?'pvp':'pve'}),true,true);
        root.querySelector('[name=talentos]').focus({preventScroll:true});
        return;
    }
    if(el.name==='enfoque'){
        const actual=splitRoute().q.get('modo')||'historia';
        const modo=el.value==='pvp'?(actual.startsWith('arena-')?actual:'arena-ataque'):(actual.startsWith('arena-')?'historia':actual);
        navigate(withQuery({enfoque:el.value,modo,etapa:null,comparar:null,prueba:null}),true,true);
        root.querySelector('[name=enfoque]').focus({preventScroll:true});
        return;
    }
    if(el.name==='carta-build'){
        const {parts,q}=splitRoute(),m=mage.get(parts[1]);
        const b=builds.find(x=>x.id===m.id);
        const r=rows.find(x=>x.ID===m.id&&x['Lámina']===(modeBy(q.get('modo'))?.id||'historia'));
        const opcion=b.cartasBuild.find(x=>x.id===el.value);
        const detalle=document.getElementById('card-choice');
        detalle.innerHTML=detalleCartaBuild(b,m,r,opcion);
        detalle.querySelectorAll('[data-efectos]').forEach(ayudasEfecto.decorar);
        history.replaceState(history.state,'',withQuery({vista:'cartas',carta:opcion.id}));
        for(const tab of root.querySelectorAll('.profile-tabs [role="tab"]'))tab.href=withQuery({vista:tab.id.slice(4)});
        root.querySelector('[data-comparar-carta]').href=withQuery({vista:'cartas'});
        return;
    }
    if(el.name==='grado-pieza'||el.name==='mejora-pieza'){
        const sheet=el.closest('.gear-sheet'),b=buildDeModo(builds.find(x=>x.id===sheet.dataset.build),sheet.dataset.enfoque,sheet.dataset.etapa??splitRoute().q.get('etapa'));
        const grado=sheet.querySelector('[name=grado-pieza]').value;
        const niveles=window.CLAN.equipo.piezas[b.piezas[0].objeto][grado].mejora.length;
        const nivel=Math.min(Number(sheet.querySelector('[name=mejora-pieza]').value),niveles-1);
        cerrarAyudaPieza();
        const listaAbierta=sheet.querySelector('.piece-list').open;
        sheet.innerHTML=equipoBuild(b,grado,nivel);
        sheet.querySelector('.piece-list').open=listaAbierta;
        sheet.querySelector('[name="'+el.name+'"]').focus({preventScroll:true});
        return;
    }
    if(el.name==='etapa-stats'){
        document.getElementById('cifras').innerHTML=cifrasPerfil(mage.get(splitRoute().parts[1]),el.value);
        return;
    }
    if(el.name==='coste-perfil'){
        document.getElementById('coste-detalle').innerHTML=costePerfil(mage.get(splitRoute().parts[1]).ficha.progresion,el.value);
        return;
    }
    if(el.name==='accion-kit'){elegirAccion(el.value);return}
    if(['nivel-kit','nivel-carta','nivel-modificada'].includes(el.name)){
        const {parts,q}=splitRoute(),m=mage.get(parts[1]);
        if(el.name==='nivel-kit'){
            const indice=Number(root.querySelector('[data-accion][aria-pressed="true"]').dataset.accion);
            document.getElementById('acciones').innerHTML=detalleAccion(m,modeBy(q.get('modo'))?.id||'historia',Number(el.value),indice);
            document.querySelectorAll('#acciones [data-efectos]').forEach(ayudasEfecto.decorar);
        }else{
            const card=el.closest('[data-carta]');
            const c=m.ficha.cartas.find(c=>c.id===card.dataset.carta);
            const passive=el.name==='nivel-carta';
            const bloque=card.querySelector(passive?'[data-pasiva]':'[data-modificada]');
            bloque.innerHTML=efectoCarta(passive?c.pasiva:c.efecto,Number(el.value));
            bloque.querySelectorAll('[data-efectos]').forEach(ayudasEfecto.decorar);
        }
        return;
    }
    const {parts:[page]}=splitRoute();
    if(el.name==='modo' && page==='equipos'){
        navigate(modeLink(page,el.value),false,true);
        root.querySelector('[name=modo]').focus({preventScroll:true});
        return;
    }
    const url=el.name==='modo'&&page==='tiers'?modeLink(page,el.value)+(location.hash.includes('?')?'?'+splitRoute().q:''):withQuery(page==='personaje'&&el.name==='modo'?{modo:el.value,etapa:null,comparar:null,enfoque:el.value.startsWith('arena-')?'pvp':'pve'}:{[el.name]:el.value});
    navigate(url,true,true);root.querySelector('select[name="'+el.name+'"]')?.focus({preventScroll:true});
});
root.addEventListener('input',e=>{
    if(e.target.name!=='buscar')return;
    history.replaceState({...history.state,y:scrollY},'',withQuery({buscar:e.target.value}));
    const {parts:[page,id],q}=splitRoute();
    if(page==='inicio')document.querySelector('#hits').innerHTML=quickHits(e.target.value,q.get('modo')||baseMode);
    else if(page==='tiers'){
        const mode=modeBy(id), filtered=filasDeTier(mode,q);
        document.querySelector('#tier-results').innerHTML=listaDeTier(filtered,mode);
        document.querySelector('#tier-count').textContent=recuentoTier(filtered.length);
    }else if(page==='plantel')document.querySelector('#rosterlist').innerHTML=rosterList(rosterMatches(q));
});
window.addEventListener('popstate',()=>{const y=history.state?.y||0;render();requestAnimationFrame(()=>window.scrollTo(0,y))});
document.querySelector('dialog').addEventListener('close',()=>document.querySelector('#lamina')?.remove());
render();

