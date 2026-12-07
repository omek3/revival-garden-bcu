'use strict';

// Arise documenta las familias de estas variantes. En las demás se infieren por rol.
const paginasJoyas={100102:38,100501:64,100502:66,103202:102,103301:106,105001:112,107101:116,109101:122,112101:130,112201:136,116101:146,120601:172,120801:174,123401:176,123601:178};
const familiasJoyas={
    fisico:['Convicción','Valor','Convicción'],
    magico:['Valor','Valor','Convicción'],
    Defensor:['Honor','Honor','Aventura'],
    barrera:['Aventura','Honor','Aventura'],
    Sanador:['Esperanza','Sabiduría','Esperanza'],
    Apoyo:['Destino','Destino','Cautivadores'],
    Debilitador:['Resentimiento','Resentimiento','Rencor']
};
function selloGuia(tipo){
    const trazo={
        Collar:'M4 3c0 8 3 12 8 13 5-1 8-5 8-13M9 18l3-3 3 3-3 4z',
        Anillo:'M8 5l2-3h4l2 3-4 4zM8 5h8M9 8a7 7 0 1 0 6 0',
        Pendientes:'M7 3a2 2 0 1 0 .01 0M17 3a2 2 0 1 0 .01 0M7 7v3l-3 6 3 5 3-5-3-6M17 7v3l-3 6 3 5 3-5-3-6',
        Piedra:'M12 2l8 6v9l-8 5-8-5V8zM4 8l8 4 8-4M12 12v10M4 17l4-7 4-8 4 8 4 7'
    }[tipo];
    return '<svg class="sello-guia" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+trazo+'"/></svg>';
}
function familiaJoya(n){
    // Solo se traducen nombres ingleses contrastados con el juego.
    const en={Resentimiento:'Resentment',Rencor:'Grudge'}[n];
    return en?'<span data-talento-es="'+n+'">'+en+'</span>':esc(n);
}
function accesoriosPerfil(m,enfoque){
    const arena=enfoque==='pvp',modo=arena?'Arena':'PvE',id=m.id,rol=m.rol,pag=paginasJoyas[id];
    const titulo='<h3>Accesorios <small>LR · '+modo+'</small></h3>';
    if(!familiasJoyas[rol]&&rol!=='Atacante')return '<section class="joyas">'+titulo+'<p>Sin verificar. Confirma la clase de esta variante antes de gastar un selector exclusivo.</p></section>';
    const atacante=rol==='Atacante',magico=prioridadesTalento[id]?.[0]==='matk';
    const tipo=atacante?(magico?'magico':'fisico'):id==='120601'?'barrera':rol;
    const familias=[...familiasJoyas[tipo]],debuff=rol==='Debilitador';
    const statsJ=atacante?[magico?'MATK %':'ATK %','CRIT DMG','CRIT Rate']:['DEF %','HP %','CRIT RES'];
    if(rol==='Sanador'||tipo==='barrera'||id==='100201')statsJ[0]='MATK %';
    if(id==='100201')familias[0]='Según disponibilidad';
    let uso={
        Atacante:arena?'Busca el crítico contra rivales con CRIT RES. Si caes antes de atacar, prueba un anillo de HP %.':'Mantén CRIT Rate y CRIT DMG para daño directo. Si ya alcanzas el máximo contra el objetivo, evita acumular más probabilidad.',
        Defensor:arena?'Prioriza aguantar la apertura. Los pendientes de CRIT RES ayudan contra equipos de ráfaga.':'Conserva DEF y HP para aguantar golpes seguidos. Si el jefe apenas hace críticos, elige los pendientes con mejores substats defensivas.',
        Sanador:arena?'Si caes antes de curar, prueba un collar de DEF % y conserva HP.':'El collar de MATK mejora la cura. Busca también MATK en las substats si el grupo ya sobrevive.',
        Apoyo:arena?'Aguanta la apertura para potenciar al equipo. Prioriza resistencia al crítico si recibes la primera ráfaga.':'Conserva HP y DEF para repetir los beneficios. Si el enemigo apenas hace críticos, prioriza las substats defensivas.',
        Debilitador:arena?'Prueba Rencor 3/3 si abres con la especial y necesitas frenar al atacante rival. Si abres con la habilidad 2, conserva las mejores estadísticas principales.':'Mantén la mezcla si el jefe es inmune o el perjuicio cae en un esbirro. Prueba Rencor 3/3 si el daño del jefe amenaza al grupo.'
    }[rol];
    const notas={
        100501:arena?'Cuenta el crítico que aporta la especial. Si te eliminan antes de aprovecharlo, prueba HP en el anillo.':'Compara el crítico con y sin la mejora de la especial. Si ya aciertas críticos de forma fiable, prioriza CRIT DMG.',
        100502:arena?'Si tu objetivo es aplicar Silencio total y sobrevives a la apertura, mantén daño. Si caes antes, prueba HP en el anillo.':'Comprueba el crítico de la habilidad 2 y de la especial por separado. Evita optimizar solo la básica.',
        103202:arena?'Para revivir, Mimosa debe sobrevivir. Si cae primero, prueba un collar de DEF % aunque reduzca la cura.':'MATK mejora las tres curas. Mantén HP para sobrevivir hasta la especial.',
        103201:arena?'Prioriza HP si peligra la sanadora. También mejora la cura adicional de su especial.':'Combina MATK para la cura individual con HP para la recuperación adicional de la especial.',
        120601:arena?'MATK refuerza la barrera. Pasa a DEF en el collar si Rades cae antes de lanzarla.':'Mantén MATK si la barrera protege al grupo. Busca HP y DEF si el propio Rades es quien cae.',
        100201:arena?'Busca MATK para la barrera si tienes un collar compatible de Apoyo. Si necesitas aguantar la apertura, usa DEF.':'Prioriza MATK para ambas barreras. Si tu clase no ofrece ese collar, busca MATK en substats.',
        134101:'La barrera escala con los HP de Baro. Prioriza el anillo de HP % y busca más HP en substats.',
        123601:arena?'Si repites la especial con An Insight into Hardships, prueba Rencor 3/3 para proteger al grupo. Si necesitas la habilidad 2, prioriza la mezcla defensiva.':'Contra un jefe que admita reducción de daño, prueba Rencor 3/3 si repites la especial. Para prolongar perjuicios con la habilidad 2, mantén la mezcla.'
    };
    uso=notas[id]||uso;
    const slots=['Collar','Anillo','Pendientes'].map((n,i)=>'<div>'+selloGuia(n)+'<div><dt>'+n+'</dt><dd><strong>'+statsJ[i]+'</strong><span>'+familiaJoya(familias[i])+'</span></dd></div></div>').join('');
    const origen=pag?'Familias del libro Clover Arise, p. '+pag+', para esta variante.':'Selección orientativa por rol a partir de las familias de Clover Arise.';
    const bonos=debuff?'<p><b>Rencor · Grudge 3/3.</b> Al usar la especial, el enemigo con mayor ataque total inflige un 25 % menos de daño durante dos turnos. No se acumula.</p><p><b>Resentimiento · Resentment 3/3.</b> Si el objetivo ya tiene un perjuicio, el portador le aplica un 25 % más de daño recibido antes del golpe. La duración sigue sin verificar. No cuentes el bono para el siguiente aliado. Ambos textos proceden de capturas del juego.</p>':'<p>El efecto exacto de los sets completos de esta clase en Undead sigue sin verificar. Comprueba el bono 3/3 antes de sacrificar una principal.</p>';
    return '<section class="joyas" data-modo="'+enfoque+'">'+titulo+'<dl>'+slots+'</dl><small>Mezcla orientativa · sin bono de 3 piezas</small><p>'+esc(uso).replace('Rencor',familiaJoya('Rencor'))+'</p>'+
        '<details><summary>Familias orientativas y bonos de 3 piezas</summary><p>'+origen+' Busca primero la estadística indicada y comprueba la clase. La mezcla de familias no activa un bono de tres. Los nombres en español del libro pueden variar en el juego.</p>'+bonos+source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Accesorios y requisitos de clase')+'</details></section>';
}
