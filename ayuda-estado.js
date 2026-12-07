'use strict';

(()=>{
    const tip=document.createElement('div');
    tip.id='ayuda-estado';tip.setAttribute('role','tooltip');tip.className='ayuda-estado';tip.hidden=true;
    document.body.append(tip);
    let activo=null,temporizador,fijado=false,descartado=null;
    const disparador='.estado-termino,[data-conjunto],[data-guia]';
    function cerrar(){
        clearTimeout(temporizador);
        if(activo){activo.removeAttribute('aria-describedby');activo.classList.remove('estado-activo');}
        tip.hidden=true;activo=null;fijado=false;
    }
    function colocar(){
        if(!activo)return;
        const r=activo.getBoundingClientRect(),w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
        if(!activo.isConnected||r.bottom<0||r.top>h){cerrar();return;}
        const margen=8,arriba=r.top-tip.offsetHeight-margen;
        const lateral=activo.closest('.especial-picker') && r.right+tip.offsetWidth+margen*2<=w;
        tip.style.left=(lateral?r.right+margen:Math.max(margen,Math.min(r.left,w-tip.offsetWidth-margen)))+'px';
        const y=lateral?r.top:r.bottom+margen+tip.offsetHeight<=h?r.bottom+margen:arriba;
        tip.style.top=Math.max(margen,Math.min(y,h-tip.offsetHeight-margen))+'px';
    }
    function contenidoEstado(btn,data){
        const {titulo,regla,tiempo:[etiqueta,valor,contexto]}=data;
        const cab=document.createElement('strong');cab.className='estado-titulo';cab.append(ayudasEfecto.icono(regla),titulo);
        cab.dataset.nombreEstado=titulo;
        const descripcion=document.createElement('p');descripcion.textContent=regla.descripcion;
        const duracion=document.createElement('p'),label=document.createElement('b');label.textContent=etiqueta+' · ';duracion.append(label,valor);
        const origen=document.createElement('small');origen.textContent=regla.icono?'Icono de referencia · Black Clover M':'Símbolo de la guía · icono del juego sin verificar';
        tip.replaceChildren(cab,descripcion,duracion);
        if(contexto && contexto.trim().toLowerCase()!==btn.textContent.trim().toLowerCase()){
            const frase=document.createElement('p');frase.className='estado-contexto';frase.textContent=contexto.trim()+'.';tip.append(frase);
        }
        tip.append(origen);
    }
    function mostrar(btn){
        clearTimeout(temporizador);
        if(activo===btn)return;
        cerrar();
        if(btn.hasAttribute('data-guia')){
            const titulo=document.createElement('strong'),texto=document.createElement('p');
            titulo.textContent=btn.dataset.guia;
            const [principal,bono]=btn.dataset.efecto.split(' Bono 3/3 · ');
            texto.textContent=principal;
            if(bono){
                const linea=document.createElement('p'),etiqueta=document.createElement('b');
                etiqueta.textContent='Bono 3/3 · ';linea.append(etiqueta,bono);texto.append(linea);
            }
            tip.replaceChildren(titulo,texto);
        }else if(btn.hasAttribute('data-conjunto')){
            tip.replaceChildren(contenidoAyudaSet(btn));
        }else{
            const data=ayudasEfecto.datos.get(btn);
            if(!data)return;
            contenidoEstado(btn,data);
        }
        tip.hidden=false;activo=btn;btn.setAttribute('aria-describedby',tip.id);btn.classList.add('estado-activo');colocar();
    }
    function salida(){
        clearTimeout(temporizador);
        temporizador=setTimeout(()=>{
            if(!fijado&&activo&&!activo.matches(':hover,:focus-visible')&&!tip.matches(':hover'))cerrar();
        },180);
    }
    document.addEventListener('pointermove',e=>{
        if(e.pointerType==='touch')return;
        const btn=e.target.closest(disparador);
        if(descartado!==btn)descartado=null;
        if(btn && btn!==descartado && !fijado)mostrar(btn);
        if(tip.contains(e.target))clearTimeout(temporizador);
    });
    document.addEventListener('pointerout',e=>{
        if(e.target.closest(disparador+',.ayuda-estado'))salida();
    });
    document.addEventListener('focusin',e=>{
        const btn=e.target.closest(disparador);
        if(btn){
            if(btn!==descartado){const r=btn.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)btn.scrollIntoView({block:'nearest'});mostrar(btn);}
        }else{descartado=null;cerrar();}
    });
    document.addEventListener('focusout',e=>{if(e.target===activo&&!e.relatedTarget)cerrar();});
    document.addEventListener('click',e=>{
        if(e.target.closest('.especial-picker')){cerrar();return;}
        const btn=e.target.closest(disparador);
        if(btn){
            if(btn===activo&&fijado){descartado=btn;cerrar();}
            else {descartado=null;mostrar(btn);fijado=true;}
        }else if(!tip.contains(e.target))cerrar();
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&activo){descartado=activo;cerrar();e.preventDefault();}});
    window.addEventListener('scroll',colocar,{passive:true});window.addEventListener('resize',colocar);
    // La ficha se renderiza de nuevo al variar el nivel o la ruta.
    new MutationObserver(()=>{if(activo&&!activo.isConnected)cerrar();}).observe(document.querySelector('main'),{childList:true,subtree:true});
})();
