'use strict';

(() => {
    let activo = -1;
    let devolverFoco = false;
    const campo = () => document.querySelector('#mage-query');
    const lista = () => document.querySelector('#mage-results');

    function abrir(input) {
        const palabras=norm(input.value.trim()).split(/\s+/);
        const opciones=builds.map(b=>mage.get(b.id)).filter(m=>{
            const texto=norm([m.nombre,variant(m),m.variante,m.variante_es,m.afinidad,m.rol,m.rareza].join(' '));
            return palabras.every(p=>texto.includes(p));
        }).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')||variant(a).localeCompare(variant(b),'es'));
        const actual=splitRoute().q.get('build');
        lista().innerHTML=opciones.map(m=>'<div role="option" id="mage-'+m.id+'" data-elegir="'+m.id+
            '" aria-selected="'+(m.id===actual)+'">'+identidadBuscador(m)+'</div>').join('');
        lista().parentElement.hidden=false;
        lista().parentElement.scrollTop=0;
        input.setAttribute('aria-expanded','true');input.removeAttribute('aria-activedescendant');
        input.closest('.mage-picker').querySelector('[data-mage-empty]').hidden=opciones.length>0;
        input.closest('.mage-picker').querySelector('[role=status]').textContent=opciones.length+' resultados';
        activo=-1;
    }
    function cerrar() {
        const input=campo();if(!input)return;
        input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
        lista().parentElement.hidden=true;activo=-1;
    }
    function elegir(id) {
        const b=builds.find(x=>x.id===id);
        const {q}=splitRoute();
        const params=new URLSearchParams({enfoque:q.get('enfoque')==='pvp'?'pvp':'pve'});
        for(const k of ['hasta','min','orden'])if(q.has(k))params.set(k,q.get(k));
        if(q.get('etapa')==='superior')params.set('etapa','superior');
        const destino=b?rutaPersonaje(b,params):rutaFarmeo('equipo-poder','','',q);
        if(id===splitRoute().q.get('build')){cerrar();campo().value='';}
        else navigate(destino,false,true);
        devolverFoco=true;campo().focus({preventScroll:true});devolverFoco=false;
        campo().closest('.mage-picker').querySelector('[role=status]').textContent=b?'Seleccionado: '+mage.get(id).nombre+' · '+variant(mage.get(id)):'Selección borrada';
    }
    document.addEventListener('focusin',e=>{
        if(e.target.id==='mage-query'&&!devolverFoco)abrir(e.target);
        else if(!e.target.closest('.mage-picker'))cerrar();
    });
    window.addEventListener('blur',cerrar);
    document.addEventListener('input',e=>{if(e.target.id==='mage-query')abrir(e.target);});
    document.addEventListener('mousedown',e=>{if(e.target.closest('[data-elegir]'))e.preventDefault();});
    document.addEventListener('click',e=>{
        if(e.target.closest('.mage-toggle')){
            const input=campo();input.value='';input.focus({preventScroll:true});abrir(input);return;
        }
        const op=e.target.closest('[data-elegir]');
        if(op)elegir(op.dataset.elegir);
        else if(e.target.closest('[data-sin-build]'))elegir(null);
        else if(e.target.id==='mage-query'&&e.target.getAttribute('aria-expanded')==='false')abrir(e.target);
        else if(!e.target.closest('.mage-picker'))cerrar();
    });
    document.addEventListener('keydown',e=>{
        const input=e.target;
        if(e.key==='Escape'&&input.closest('.mage-menu')){
            cerrar();devolverFoco=true;campo().focus({preventScroll:true});devolverFoco=false;return;
        }
        if(input.id!=='mage-query'||e.isComposing)return;
        if(e.key==='Escape'){cerrar();return;}
        if(!['ArrowDown','ArrowUp','Enter'].includes(e.key))return;
        if(input.getAttribute('aria-expanded')==='false'){
            if(e.key==='Enter')return;
            abrir(input);
        }
        const opciones=lista().children;if(!opciones.length)return;
        e.preventDefault();
        if(e.key==='Enter'){
            if(activo>=0||opciones.length===1)elegir(opciones[Math.max(0,activo)].dataset.elegir);
            else input.closest('.mage-picker').querySelector('[role=status]').textContent='Elige una variante con las flechas y pulsa Intro.';
            return;
        }
        opciones[activo]?.classList.remove('activo');
        activo=e.key==='ArrowDown'?Math.min(activo+1,opciones.length-1):activo<0?opciones.length-1:Math.max(activo-1,0);
        const op=opciones[activo];op.classList.add('activo');
        input.setAttribute('aria-activedescendant',op.id);op.scrollIntoView({block:'nearest'});
    });
})();
