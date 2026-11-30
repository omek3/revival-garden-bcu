'use strict';
const efectosVisibles=typeof IntersectionObserver==='function'?new IntersectionObserver(entradas=>{
    for(const entrada of entradas)if(entrada.isIntersecting){
        ayudasEfecto.decorar(entrada.target);
        efectosVisibles.unobserve(entrada.target);
    }
},{rootMargin:'500px'}):null;
// Construye las definiciones al abrirlas. El índice y las anclas funcionan sin JavaScript.
function anotarEfectos(elemento) {
    const texto=elemento.textContent;
    if(efectosVisibles)efectosVisibles.observe(elemento);
    else ayudasEfecto.decorar(elemento);
    if (!estadosCombate.some(([regex])=>regex.test(texto))) return;
    const details=document.createElement('details');
    details.className='effect-notes';
    const summary=document.createElement('summary');
    summary.textContent='Qué significan los efectos';
    details.append(summary);
    details.addEventListener('toggle',()=>{
        if(!details.open || details.querySelector('dl')) return;
        const plantilla=document.createElement('template');
        plantilla.innerHTML=glosarioCombate(texto);
        details.append(plantilla.content.querySelector('dl'));
    });
    if(elemento.tagName==='P') elemento.after(details);
    else elemento.append(details);
}
for (const table of document.querySelectorAll('.catalogue table')) {
    const last=table.querySelector('thead th:last-child')?.textContent || '';
    if(!['Efectos documentados sin carta propia','Efecto publicado','Pasiva'].includes(last))continue;
    table.querySelectorAll('tbody td:last-child').forEach(anotarEfectos);
}
for (const strong of document.querySelectorAll('.catalogue p>strong:first-child')) {
    if (/^Pasiva de carta|^(?:Skill [12]|Especial) con carta/.test(strong.textContent))anotarEfectos(strong.parentElement);
}
