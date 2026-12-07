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
const bonosJoya={
    Honor:'Al atacar a un enemigo con Provocación o Provocación mejorada, reduce un 35 % la curación que recibe durante un turno. No se acumula.',
    Aventura:'Cuando el portador activa DMG RES al recibir un golpe, reduce un 25 % el ataque total del agresor durante un turno. No se acumula. No cuentes con reducir el golpe que lo activa.',
    Rencor:'Al usar la especial, el enemigo con mayor ataque total inflige un 25 % menos de daño durante dos turnos. No se acumula.',
    Resentimiento:'Si el objetivo ya tiene un perjuicio, antes del golpe le aplicas un 25 % más de daño recibido. Duración sin verificar. No presupongas que beneficia al siguiente aliado.'
};
const dibujosJoya={fisico:['38-0','38-1','38-2'],magico:['130-0','38-1','38-2'],Sanador:['102-0','102-1','102-2'],Apoyo:['106-0','106-1','106-2'],Defensor:['176-0','176-1','176-2'],barrera:['172-0','176-1','176-2'],Debilitador:['178-0','178-1','178-2']};
function tituloFamilia(f){
    const en={Aventura:'Adventure',Rencor:'Grudge',Resentimiento:'Resentment'}[f];
    return en?en+' / '+f:f;
}
function ayudaGuia(titulo,efecto){
    return ' data-guia="'+esc(titulo)+'" data-efecto="'+esc(efecto)+'"';
}
function iconoGuia(archivo){
    return '<img class="icono-guia" src="assets/guias/'+archivo+'" width="44" height="44" alt="">';
}
function piedraGuia(stat,razon){
    const [archivo,familia,efecto]=({
        DEF:['def_01','Defense','Aumenta la defensa. Su utilidad baja si el rival ignora DEF.'],
        HP:['asi_03','Life','Aumenta los HP máximos y ayuda a sobrevivir hasta el siguiente turno.'],
        SPD:['asi_01','Speed','Aumenta la velocidad. Comprueba el orden de actuación del equipo.'],
        ATK:['atk_01','Attack','Busca ataque físico para habilidades que escalan con ATK.'],
        MATK:['atk_01','Attack','Icono de la familia de ataque. Equipa la piedra solo si su descripción incluye ataque mágico.']
    })[stat];
    return '<button type="button" class="piedra"'+ayudaGuia(familia+' · '+stat,efecto+' El valor depende de la piedra. Se coloca en la ranura central de la rama y no tiene bono de conjunto.')+'>'+iconoGuia(archivo+'.webp')+'<span><b>Piedra · '+stat+'</b><br>'+esc(razon)+'</span></button>';
}
function familiaJoya(n){
    // Solo se traducen nombres ingleses contrastados con el juego.
    const en={Aventura:'Adventure',Resentimiento:'Resentment',Rencor:'Grudge'}[n];
    return en?'<span data-talento-es="'+n+'">'+en+'</span>':esc(n);
}
function accesoriosPerfil(m,enfoque){
    const arena=enfoque==='pvp',modo=arena?'Arena':'PvE',id=m.id,rol=m.rol,pag=paginasJoyas[id];
    const titulo='<h3>Accesorios <small>LR · '+modo+'</small></h3>';
    if(!familiasJoyas[rol]&&rol!=='Atacante')return '<section class="joyas">'+titulo+'<p>Sin verificar. Confirma la clase de esta variante antes de gastar un selector exclusivo.</p></section>';
    const atacante=rol==='Atacante',magico=prioridadesTalento[id]?.[0]==='matk';
    const tipo=atacante?(magico?'magico':'fisico'):id==='120601'?'barrera':rol;
    const familias=[...familiasJoyas[tipo]];
    const statsJ=atacante?[magico?'MATK %':'ATK %','CRIT DMG','CRIT Rate']:['DEF %','HP %','CRIT RES'];
    if(rol==='Sanador'||tipo==='barrera'||id==='100201')statsJ[0]='MATK %';
    if(id==='100201')familias[0]='Clase por verificar';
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
    if(rol==='Defensor')uso+=' Si mantienes la supervivencia, elige Adventure 3/3 cuando bloquees a menudo y el rival admita reducción de ataque. Reserva Honor 3/3 para cortar curas con Provocación.';
    if(id==='123401')uso=arena?'Para Mars, prueba Adventure 3/3 si bloqueas a menudo y sigues aguantando la apertura. Si pierdes DEF o HP, usa la mezcla indicada. Honor solo interesa contra curas y con Provocación.':'Para Mars, conserva la mezcla frente a jefes inmunes. Prueba Adventure 3/3 si activas DMG RES con frecuencia y el jefe admite reducción de ataque.';
    const efectos=['DEF % mejora la defensa.','HP % aumenta la vida máxima.','CRIT RES reduce la probabilidad de recibir críticos.'];
    if(statsJ[0]!=='DEF %')efectos[0]=statsJ[0]+' mejora el escalado de las habilidades que usan ese atributo.';
    if(atacante){efectos[1]='CRIT DMG aumenta el daño de los críticos.';efectos[2]='CRIT Rate aumenta la probabilidad de crítico.';}

    const sets=[...new Set(familiasJoyas[tipo])];
    const pendiente='Sin verificar en Undead. Conserva las mejores estadísticas hasta confirmar el bono.';
    const slots=['Collar','Anillo','Pendientes'].map((n,i)=>{
        const f=familias[i],archivo=id==='100201'&&i===0?'172-0':dibujosJoya[tipo][i];
        const ayuda=efectos[i]+' '+(f==='Clase por verificar'?'Dibujo ilustrativo. Comprueba la clase.':'Bono 3/3 · '+(bonosJoya[f]||pendiente)+' Requiere las tres piezas de esta familia.');
        return '<div tabindex="0" role="group" aria-label="'+esc(n+' · '+f)+'"'+ayudaGuia(n+' · '+tituloFamilia(f)+' · '+statsJ[i],ayuda)+'>'+iconoGuia(archivo+'.png')+'<div><dt>'+n+'</dt><dd><strong>'+statsJ[i]+'</strong><span>'+familiaJoya(f)+'</span></dd></div></div>';
    }).join('');
    const origen=pag?'Referencia de esta variante en Clover Arise, p. '+pag+'.':'Selección orientativa por rol basada en Clover Arise.';
    const bonos=sets.map(f=>'<p><b>'+familiaJoya(f)+' · 3/3</b> '+(bonosJoya[f]||pendiente)+'</p>').join('');
    const ejemplo=rol==='Defensor'?'<div class="trio-guia" tabindex="0" role="group" aria-label="Adventure 3/3"'+ayudaGuia('Adventure / Aventura · 3/3',bonosJoya.Aventura)+'>'+['172-0','52-1','176-2'].map(k=>iconoGuia(k+'.png')).join('')+'<b>'+familiaJoya('Aventura')+' · 3/3</b></div><p>En Arise, p. 52, el collar y el anillo de Adventure llevan MATK y CRIT DMG. Comprueba las principales disponibles en Undead antes de cambiar.</p>':'';
    return '<section class="joyas" data-modo="'+enfoque+'">'+titulo+'<dl>'+slots+'</dl><small>Mezcla por estadísticas · sin bono 3/3</small><p>'+esc(uso).replace('Rencor',familiaJoya('Rencor')).replace('Adventure',familiaJoya('Aventura'))+'</p>'+
        '<details><summary>Comparar bonos de 3 piezas</summary>'+bonos+ejemplo+'<p>'+origen+' Los dibujos y las estadísticas son orientativos. Verifica la clase en el juego. Los bonos con cifras proceden de capturas de Undead.</p>'+source('https://www.hideoutgacha.com/games/black-clover-m/gear-guide','Accesorios y requisitos de clase')+'</details></section>';
}
