'use strict';

function formaNumero(raw) {
    const n=Number(raw.replace(/,/g,'').replace('%',''));
    return new Intl.NumberFormat('es-ES',{useGrouping:'always',maximumFractionDigits:3}).format(n)+(raw.endsWith('%')?' %':'');
}
function conNivel(texto,nivel) {
    return texto.replace(/‹([^›]+)›/g,(serie,contenido)=>{
        const niveles=contenido.split(' / ');
        return niveles[nivel-1] ?? serie;
    });
}
function controlNivel(key,total) {
    return select(key,key==='nivel-carta'?'Nivel de carta':'Nivel de habilidad',Array.from({length:total},(_,i)=>[String(i+1),String(i+1)]),'1');
}
function parejaDeAccion(accion){
    const ancla=accion?.nombre.match(/\]\(#(m-[\w-]+)\)$/)?.[1];
    return ancla && members.find(m=>m.kit_catalogo?.endsWith('#'+ancla));
}
function iconoPareja(src){
    return '<img class="combo-icon" src="'+esc(src)+'" width="32" height="32" alt="">';
}
function iconoAccion(a){
    if(a?.tipo==='Combinado')return iconoPareja('assets/parejas/combinado.webp');
    if(a?.tipo!=='Ataque conjunto')return '';
    const slug=a.nombre.match(/\]\(#m-([\w-]+)\)$/)?.[1];
    if(!slug)return '';
    return iconoPareja(parejaDeAccion(a)?.retrato||'assets/parejas/'+slug+'.webp');
}
function consejoEquipo(modo){
    const consejo=tacticasPareja[modo];
    const iniciador=consejo.id && mage.get(consejo.id);
    const habilidad=iniciador?.ficha.acciones.find(a=>a.tipo===consejo.tipo);
    return '<aside class="turno-clave"><strong>Cuándo usar el combinado</strong><p>'+esc(consejo.texto)+'</p>'+
        (habilidad?enlaceAccion(iniciador,modo,habilidad.tipo,'Ver habilidad de '+iniciador.nombre):'')+'</aside>';
}
function reglasPareja(){
    return '<p>Coloca juntos a los magos de las plazas 1 y 2, o 3 y 4. El icono dorado indica un combinado normal. El multicolor identifica un ataque conjunto exclusivo de esas variantes.</p>'+
        '<p>El mago empieza con 8 SP. Si inicia el combinado con la barra llena, gasta 6 y le quedan 2. Su especial cuesta 8. El compañero conserva sus SP y su especial, aunque ambos entran en recarga para otro combinado. El compañero debe estar vivo y libre de perjuicios.</p>'+source(reglasCombate,'Reglas de los ataques combinados');
}
function enlaceAccion(m,modo,tipo,texto){
    const accion=tipo==='Ataque conjunto'?'unido':'combinado';
    return '<a href="'+charLink(m.id,modo)+'&amp;vista=kit&amp;accion='+accion+'">'+esc(texto)+'</a>';
}
function guiaPareja(m,modo){
    const acciones=m.ficha?.acciones||[];
    const normal=acciones.find(a=>a.tipo==='Combinado');
    const unido=acciones.find(a=>a.tipo==='Ataque conjunto');
    const pareja=parejaDeAccion(unido);
    const nombrePareja=pareja?pareja.nombre+' · '+variant(pareja):unido?.nombre.split('[')[1]?.split(']')[0];
    const fuenteSP={Atacante:'18 % al atacar o derrotar a un enemigo',Defensor:'25 % al recibir un ataque',Sanador:'20 % al curar o conceder una barrera',Apoyo:'20 % al aplicar un beneficio',Debilitador:'30 % al aplicar un perjuicio al enemigo'};
    const sp=fuenteSP[m.rol];
    return '<details class="guia-pareja"><summary>'+(iconoAccion(unido||normal)||iconoPareja('assets/parejas/combinado.webp'))+'Ataques combinados'+(nombrePareja?' · '+esc(nombrePareja):' y posición del compañero')+'</summary>'+
        (normal?'<p>'+enlaceAccion(m,modo,normal.tipo,'Ver combinado normal')+'</p>':'<p>Efecto del combinado de esta variante · Sin verificar.</p>')+
        (unido?'<p>'+enlaceAccion(m,modo,unido.tipo,'Ver ataque conjunto con '+nombrePareja)+'</p>':'')+reglasPareja()+
        (sp?'<p><b>Recuperar SP</b> · Este mago gana 1 SP al empezar su turno. Su clase tiene además una probabilidad de ganar 1 SP: '+esc(sp)+'. '+source('https://www.hideoutgacha.com/games/black-clover-m/classes-and-attributes','SP por clase')+'</p>':'')+'</details>';
}
function combinadosEquipo(titulares,modo,personalizada){
    const pares=[titulares.slice(0,2),titulares.slice(2)];
    function turno(m,otro){
        const a=accionPareja(m,otro);
        const etiqueta=m.nombre+' · '+variant(m);
        return '<li><strong>Inicia '+(a?enlaceAccion(m,modo,a.tipo,etiqueta):esc(etiqueta))+'</strong><small>'+
            (a?.tipo==='Ataque conjunto'?'Ataque conjunto':'Combinado normal')+'</small><p>'+(a?inline(conNivel(a.efecto,1)):'Efecto de esta variante · Sin verificar.')+'</p></li>';
    }
    const ajustes=[];
    for(const [i,m] of titulares.entries()){
        const unido=m.ficha?.acciones.find(a=>a.tipo==='Ataque conjunto');
        const pareja=parejaDeAccion(unido);
        const j=titulares.findIndex(x=>x.id===pareja?.id);
        if(j<0||Math.floor(i/2)===Math.floor(j/2)||ajustes.some(x=>x.ids.includes(m.id)&&x.ids.includes(pareja.id)))continue;
        ajustes.push({ids:[m.id,pareja.id],texto:'Coloca juntos a '+enlaceAccion(m,modo,unido.tipo,m.nombre+' · '+variant(m))+' y '+esc(pareja.nombre+' · '+variant(pareja))+' para activar su ataque conjunto.'});
    }
    return '<details class="guia-pareja"><summary>'+iconoPareja('assets/parejas/combinado.webp')+'Ataques combinados del equipo</summary>'+
        (personalizada||tacticasPareja[modo].portada?'':consejoEquipo(modo))+
        ajustes.map(x=>'<p><strong>Si cambias el orden</strong> · '+x.texto+'</p>').join('')+
        '<p>Con el orden de titulares que ves arriba, el efecto a nivel 1 depende de quién inicia el ataque.</p>'+
        pares.map(([a,b],i)=>'<h3 tabindex="-1" data-duo="'+i+'">Plazas '+(i?'3 y 4':'1 y 2')+'</h3><p class="pareja-alineada">'+iconoPareja(a.retrato)+esc(a.nombre)+' + '+iconoPareja(b.retrato)+esc(b.nombre)+'</p><ul class="pareja-turnos">'+turno(a,b)+turno(b,a)+'</ul>').join('')+reglasPareja()+'</details>';
}
function sustitutosEquipo(t,modo,ids,personalizada){
    return t.titulares.map((plaza,i)=>{
        const titular=mage.get(plaza.id);
        const opciones=t.cambios.filter(c=>c.sale===plaza.id);
        const filas=opciones.map(c=>{
            const m=mage.get(c.entra);
            const tipo=c.principal?'Relevo principal':m.rol===titular.rol?'Otra opción del mismo rol':'Cambio de estrategia';
            const puesta=ids.indexOf(m.id);
            const texto=puesta===i?'En esta plaza':puesta>=0?'En la plaza '+(puesta+1):'Alinear en plaza '+(i+1);
            const motivo=personalizada?indicacionTurno(m,ids.map((id,j)=>j===i?m:mage.get(id)),modo):c.motivo;
            return '<article class="team-swap">'+portraitLink(m,modo)+'<div><small>'+tipo+' · '+esc(m.rol)+'</small><p>'+esc(motivo)+'</p>'+
                '<button type="button" class="alinear" data-alinear="'+m.id+'" data-indice="'+i+'"'+(puesta>=0?' disabled':'')+'>'+texto+'</button></div></article>';
        }).join('');
        const actual=mage.get(ids[i]);
        return '<details class="swap-slot" data-titular="'+esc(titular.id)+'"'+(i===0?' open':'')+'><summary><strong>'+esc(ids[i]===titular.id?plaza.funcion:actual.rol)+' · Plaza '+(i+1)+'</strong><span>'+esc(actual.nombre)+' · '+esc(variant(actual))+'</span></summary>'+filas+'</details>';
    }).join('');
}
function tituloAccion(a,modo){
    const [title,partner]=a.nombre.split(' · [');
    if(!partner)return esc(title);
    const match=partner.match(/^(.+)\]\(#(m-[\w-]+)\)$/);
    if(!match)return inline(a.nombre);
    const companion=members.find(m=>m.kit_catalogo?.endsWith('#'+match[2]));
    const href=companion?charLink(companion.id,modo)+'&amp;vista=kit':'catalogo.html#'+esc(match[2]);
    return esc(title)+'<small>Con <a href="'+href+'">'+esc(companion?companion.nombre+' · '+variant(companion):match[1])+'</a></small>';
}
function detalleAccion(m,modo,nivel,indice) {
    const a=m.ficha.acciones[indice];
    const cuerpo=conNivel(a.efecto,nivel);
    const consejo=a.tipo==='Combinado'?usoCombinado[m.id]:a.tipo==='Ataque conjunto'?usoConjunto[m.id]:'';
    return '<article class="skill"><div class="skillhead"><span class="slot">'+iconoAccion(a)+esc(a.tipo)+'</span><h3>'+tituloAccion(a,modo)+'</h3></div><p class="scope">'+esc(a.objetivo)+'</p><p data-efectos>'+inline(cuerpo)+'</p>'+
        (consejo?'<p class="consejo-personal"><b>Cuándo usarlo</b> · '+esc(consejo)+'</p>':'')+
        (a.escala?'<p class="scaling"><b>Escalado · Nv. '+nivel+'</b> '+esc(conNivel(a.escala[1],nivel))+' · '+a.escala[0]+' '+(a.escala[0]==='1'?'impacto':'impactos')+'</p>':'')+
        glosarioCombate(cuerpo)+'</article>';
}
function elegirAccion(indice){
    const {parts,q}=splitRoute();
    const bloque=document.getElementById('acciones');
    for(const item of root.querySelectorAll('[data-accion]'))item.setAttribute('aria-pressed',String(item.dataset.accion===indice));
    const selector=root.querySelector('[name=accion-kit]');
    selector.value=indice;
    selector.parentElement.querySelector('.current-symbol').innerHTML=filterSymbol('accion-kit',indice);
    bloque.innerHTML=detalleAccion(mage.get(parts[1]),q.get('modo')||baseMode,Number(root.querySelector('[name=nivel-kit]').value),indice);
    const tipo=mage.get(parts[1]).ficha.acciones[indice].tipo;
    const accion=tipo==='Combinado'?'combinado':tipo==='Ataque conjunto'?'unido':null;
    history.replaceState(history.state,'',withQuery({accion}));
    bloque.querySelectorAll('[data-efectos]').forEach(ayudasEfecto.decorar);
}
function habilidades(m,r){
    let content='<p><strong>Kit completo sin verificar.</strong> '+inline(r['Motivo del puesto'])+'</p>'+source(r['Fuente kit'],'Evidencia de esta variante');
    if(m.ficha){
    const opciones=m.ficha.acciones.map((a,i)=>[String(i),a.tipo+' · '+a.nombre.split(' · [')[0]]);
    const tipo={combinado:'Combinado',unido:'Ataque conjunto'}[splitRoute().q.get('accion')];
    const inicial=Math.max(0,m.ficha.acciones.findIndex(a=>a.tipo===tipo));
    const menu=m.ficha.acciones.map((a,i)=>'<button type="button" data-accion="'+i+'" aria-controls="acciones" aria-pressed="'+(i===inicial)+'"><small>'+iconoAccion(a)+esc(a.tipo)+'</small><span>'+esc(a.nombre.split(' · [')[0])+'</span></button>').join('');
    content='<div class="skill-desk"><div class="skill-menu" role="group" aria-label="Elegir habilidad">'+menu+'</div><div class="skill-reading"><div class="skill-level"><span>Sin carta propia</span>'+select('accion-kit','Habilidad sin carta',opciones,String(inicial))+controlNivel('nivel-kit',5)+'</div><div id="acciones">'+detalleAccion(m,r['Lámina'],1,inicial)+'</div></div></div>'+
    (m.ficha.nota?'<p class="versionnote">'+inline(m.ficha.nota)+'</p>':'')+
    (m.ficha.hitos.length?'<details><summary>Pasivas de mejora y trascendencia</summary><dl class="milestones">'+m.ficha.hitos.map(([h,via,desc])=>'<dt>'+esc(via)+' · '+esc(h)+'</dt><dd><span data-efectos>'+inline(desc)+'</span>'+glosarioCombate(desc)+'</dd>').join('')+'</dl></details>':'')+
    '<details><summary>Cómo leer el escalado</summary><p>El total suma los impactos antes de aplicar defensa y críticos. En las acciones de apoyo, consulta el efecto para saber si infligen daño. Cuando Hideout publica una sola cifra, la progresión entre niveles queda sin verificar.</p></details>'+source(m.ficha.fuente,'Habilidades de la variante')+' · '+source(reglasCombate,'Reglas de combate');
    }
    return '<section id="bloque-kit" class="combat-section">'+sectionTitle('Habilidades y efectos')+guiaPareja(m,r['Lámina'])+content+'</section>';
}
function cifrasPerfil(m,etapa){
    return Object.entries(m.ficha.stats[etapa]).map(([stat,val])=>'<div><dt>'+esc(stat)+'</dt><dd>'+esc(formaNumero(val))+'</dd></div>').join('');
}
function estadisticas(m){
    let body='<p><strong>Sin verificar.</strong> Falta un perfil de estadísticas para esta variante '+esc(m.rareza)+'.</p>';
    if(m.ficha)body='<div class="panelintro"><p>Valores sin equipo, talentos ni carta. Compara la primera copia con el mago a nivel máximo.</p>'+select('etapa-stats','Desarrollo del mago',[['inicio',m.rareza+' · Nivel 1 · Rango 0 · +0'],['lr','LR · Nivel 125 · Rango 4 · +0'],['maximo','LR · Nivel 125 · Rango 4 · +5']],'inicio')+'</div><dl class="statgrid" id="cifras">'+cifrasPerfil(m,'inicio')+'</dl><details><summary>Qué mide cada estadística y cómo se calcula</summary><p>El nivel 1 usa los valores iniciales del grado de esta variante. El perfil de Hideout publica los valores LR a +5. Para mostrar LR a +0, descontamos los cinco aumentos de estadísticas documentados de la mejora. Los efectos temporales de combate se consultan en Habilidades.</p><dl class="statdefs">'+Object.keys(m.ficha.stats.inicio).map(s=>'<dt>'+esc(s)+'</dt><dd>'+esc(statInfo[s])+'</dd>').join('')+'</dl></details>'+source(m.ficha.fuente,'Valores y mejoras de la variante')+' · '+source(reglasCombate,'Fórmula y definiciones');
    return '<section id="bloque-stats" class="combat-section">'+sectionTitle('Estadísticas')+body+'</section>';
}
function efectoCarta(descripcion,n){
    const text=conNivel(descripcion,n);
    return '<p data-efectos>'+inline(text)+'</p>'+glosarioCombate(text);
}
function miniaturaCarta(c) {
    return '<img class="card-art" src="assets/cartas/'+esc(c.id)+'.webp" alt="" width="60" height="60">';
}
function cartaDestacada(b) {
    const primera=b.cartasBuild[0],c=CLAN.cartasBuild[primera.id];
    return '<div class="build-card-pick">'+miniaturaCarta(c)+'<div><small>'+(b.etapa==='perjuicios'?'Carta propia · Uso condicionado':'Carta BiS provisional')+'</small><strong>'+esc(c.nombre)+'</strong></div><p>'+esc(b.etapa==='perjuicios'?'Solo aprovechas el Ataque concentrado de Smoke Explosion si puedes usar la habilidad 2. Revisa las alternativas si Lotus permanece silenciado.':primera.motivo)+'</p><a data-comparar-carta href="'+esc(withQuery({vista:'cartas'}))+'">Comparar cartas '+icon('arrow')+'</a></div>';
}
function grimorioPropio(c,m,r){
    const pasiva='<div><h4>Pasiva de la carta</h4>'+controlNivel('nivel-carta',6)+'<div data-pasiva>'+efectoCarta(c.pasiva,1)+'</div></div>';
    const accion='<div><h4>'+esc(c.cambio||'Habilidad modificada')+'</h4>'+controlNivel('nivel-modificada',5)+'<div data-modificada>'+efectoCarta(c.efecto,1)+'</div></div>';
    return '<article class="grimoire" data-carta="'+esc(c.id)+'"><header><div><span class="slot">Carta propia · '+esc(c.rareza)+'</span><h3>'+esc(c.nombre)+'</h3></div></header><p class="caption">La pasiva y la habilidad se mejoran por separado.</p><div class="cardcols">'+pasiva+accion+'</div><p class="carddecision"><strong>'+esc(clean(r['Carta propia']))+'</strong> en '+esc(modeBy(r['Lámina']).nombre)+'</p>'+source(m.fuente_carta,'Grimorio en Hideout')+' · <a href="catalogo.html#c-'+esc(c.id)+'">Progresión completa →</a></article>';
}
function detalleCartaBuild(b,m,r,opcion){
    const c=CLAN.cartasBuild[opcion.id];
    const propia=m.ficha.cartas.find(x=>x.id===c.id);
    let ficha;
    if(propia){
        ficha=grimorioPropio(propia,m,r);
    }else{
        const titular=mage.get(c.titular);
        const nota=titular?'Se aplica la pasiva de la primera copia. La habilidad modificada es exclusiva de '+name(titular)+' · '+variant(titular)+'.':'Magnitud publicada por Hideout. El nivel de carta correspondiente está sin verificar.';
        ficha='<article class="grimoire"><span class="slot">'+(titular?'Carta de otro mago':'Carta compartida')+' · '+esc(c.rareza)+'</span><h3>'+esc(c.nombre)+'</h3><h4>Pasiva equipada</h4>'+efectoCarta(c.pasiva,1)+'<p class="caption">'+esc(nota)+'</p>'+source(c.fuente,'Ficha de la carta')+'</article>';
    }
    const uso=opcion.uso==null?'Su uso con esta variante no figura en la tabla de Hideout.':'La equipó el '+String(opcion.uso).replace('.',',')+' % de quienes tenían esta variante en la beta cerrada del 25 de noviembre.';
    return '<div class="card-choice-reason">'+miniaturaCarta(c)+'<div><small>'+(b.cartasBuild[0].id===c.id?'Por qué es la BiS de esta build':'Cuándo elegir esta alternativa')+'</small><p>'+esc(opcion.motivo)+'</p></div></div>'+ficha+'<p class="card-evidence">'+esc(uso)+' '+source(b.fuente_build,'Build en Hideout')+'</p>';
}
function cartas(m,r,b,cid){
    const shared='<a class="textlink" href="catalogo.html#compartidas">Consultar las 31 cartas compartidas →</a>';
    let body='<h3>'+esc(clean(m.carta))+'</h3><p>Pasiva y habilidad modificada · <strong>Sin verificar</strong>.</p>'+source(m.fuente_carta,'Registro de la carta');
    if(b){
        const opciones=b.cartasBuild,primera=CLAN.cartasBuild[opciones[0].id];
        const actual=opciones.find(o=>o.id===cid)||opciones[0];
        const selector=select('carta-build','Orden de preferencia',opciones.map((o,i)=>{
            const carta=CLAN.cartasBuild[o.id];
            return [o.id,(i+1)+'. '+(i===0?'BiS · ':'')+carta.rareza+' · '+carta.nombre];
        }),actual.id);
        body='<div class="card-comparison"><aside><small>Carta BiS provisional · Primera semana</small><h3>'+esc(primera.nombre)+'</h3>'+selector+'</aside><div id="card-choice">'+detalleCartaBuild(b,m,r,actual)+'</div></div>';
    }else if(m.ficha)body=m.ficha.cartas.map(c=>grimorioPropio(c,m,r)).join('');
    return '<section id="bloque-cartas" class="combat-section">'+sectionTitle('Cartas y efectos')+body+'<details><summary>Qué conservar antes de canjear cartas SSR</summary><p>En una carta de mago, comprueba por separado la clase que necesita la pasiva y la variante que recibe la mejora de habilidad. La carta puede servirle a otro miembro de tu equipo aunque solo su titular mejore la habilidad. '+source('https://www.hideoutgacha.com/games/black-clover-m/beginner-guide','Requisitos de las cartas')+'</p><p>La tienda acepta 2 cartas SSR por un selector de carta SSR, o 3 por una página de mejora SSR. Solo admite cartas desbloqueadas y sin equipar. Antes del canje, comprueba el contenido del selector y bloquea las cartas que quieras conservar. '+source('https://www.hideoutgacha.com/games/black-clover-m/shop-guide','Tienda de cartas SSR')+'</p></details><p>'+shared+'</p></section>';
}
function pestanasPerfil(paneles,actual){
    const tabs=paneles.map(([id,label])=>'<a role="tab" id="tab-'+id+'" aria-controls="vista-'+id+'" aria-selected="'+(id===actual)+'" tabindex="'+(id===actual?'0':'-1')+'" href="'+esc(withQuery({vista:id}))+'">'+esc(label)+'</a>');
    const vistas=paneles.map(([id,,contenido])=>'<div class="profile-pane" id="vista-'+id+'" role="tabpanel" aria-labelledby="tab-'+id+'" tabindex="0"'+(id===actual?'':' hidden')+'>'+contenido+'</div>');
    return '<div class="profile-tabs" role="tablist" aria-label="Secciones del personaje">'+tabs.join('')+'</div>'+vistas.join('');
}
function activarVistaPerfil(tab){
    for(const item of tab.parentElement.children){
        const activo=item===tab;
        item.setAttribute('aria-selected',String(activo));
        item.tabIndex=activo?0:-1;
        document.getElementById(item.getAttribute('aria-controls')).hidden=!activo;
    }
    tab.focus({preventScroll:true});
    history.replaceState({...history.state,y:scrollY},'',tab.hash);
    if(tab.id==='tab-calculos')cargarCalculos();
}
document.addEventListener('keydown',e=>{
    const tab=e.target.closest('.profile-tabs [role="tab"]');
    if(!tab||!['ArrowLeft','ArrowRight','Home','End',' '].includes(e.key))return;
    e.preventDefault();
    const tabs=Array.from(tab.parentElement.children);
    let i=tabs.indexOf(tab);
    if(e.key==='Home')i=0;
    if(e.key==='End')i=tabs.length-1;
    if(e.key==='ArrowLeft')i=(i+tabs.length-1)%tabs.length;
    if(e.key==='ArrowRight')i=(i+1)%tabs.length;
    activarVistaPerfil(tabs[i]);
});
function costePerfil(datos,tipo){
    const yul=n=>formaNumero(String(n));
    let filas, columnas;
    if(tipo==='ascensos'){
        columnas=['Paso','Yul','Requisitos'];
        filas=[];
        for(let i=0;i<datos.ascensos.length;i++){
            const p=datos.ascensos[i];
            if(p.destino){
                filas.push([p.grado+' → '+p.destino,yul(p.yul),'Nivel '+p.nivel+' · Rango '+p.rango+' · Vínculo '+p.vinculo]);
            }else{
                let fin=p.rango;
                while(i+1<datos.ascensos.length){
                    const sig=datos.ascensos[i+1];
                    if(sig.destino||sig.grado!==p.grado||sig.yul!==p.yul||sig.piezas!==p.piezas||sig.rango!==fin+1)break;
                    fin=sig.rango;i++;
                }
                const paso=fin===p.rango?'Rango '+fin:'Rangos '+p.rango+'–'+fin+' (cada uno)';
                filas.push([p.grado+' · '+paso,yul(p.yul),p.piezas+' '+(p.piezas===1?'pieza de mago':'piezas de mago')]);
            }
        }
    }else if(tipo==='habilidades'){
        columnas=['Nivel','Yul','Materiales'];
        filas=datos.habilidades.map(p=>['Nivel '+p.nivel,yul(p.yul),Object.entries(p.materiales).map(([item,n])=>n+' × '+item).join(' · ')]);
    }else{
        columnas=['Mejora','Yul','Piezas de mago'];
        filas=datos.mejoras.map(p=>['+'+p.nivel,yul(p.yul),String(p.piezas)]);
    }
    const total=datos[tipo].reduce((s,p)=>s+p.yul,0);
    const objetivo={ascensos:'Hasta alcanzar LR',habilidades:'Una habilidad del nivel 1 al 5',mejoras:'Mejora de +0 a +5 en LR'}[tipo];
    return '<p class="growth-total"><strong>'+yul(total)+' Yul</strong><span>'+objetivo+'</span></p><table class="growth-table"><caption class="sr-only">'+objetivo+'</caption><thead><tr>'+columnas.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+filas.map(([paso,coste,detalle])=>'<tr><th scope="row">'+esc(paso)+'</th><td>'+coste+'</td><td>'+esc(detalle)+'</td></tr>').join('')+'</tbody></table>';
}
function progresionPerfil(m){
    const titulo=sectionTitle('Costes de progresión');
    const datos=m.ficha?.progresion;
    if(!datos)return titulo+'<p><strong>Sin verificar.</strong> Todavía falta una tabla de costes para esta variante.</p>';
    return titulo+'<div class="growth-layout"><div>'+select('coste-perfil','Qué quieres mejorar',[['ascensos','Rango y ascenso'],['habilidades','Una habilidad'],['mejoras','Mejora con piezas de mago']],'ascensos')+'<p class="caption">Cada fila indica lo que cuesta ese paso.</p>'+source(m.ficha.fuente,'Progresión en Hideout')+'</div><div id="coste-detalle">'+costePerfil(datos,'ascensos')+'</div></div>';
}
