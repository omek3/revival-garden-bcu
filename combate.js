'use strict';
// Definiciones editoriales. Las cantidades y condiciones pertenecen a la acción de cada variante.
const reglasCombate='https://www.hideoutgacha.com/games/black-clover-m/beginner-guide';
const statInfo={
    ATK:'Ataque físico. Interviene en las acciones que escalan con ATK.',
    MATK:'Ataque mágico. Interviene en las acciones que escalan con MATK.',
    DEF:'Defensa. Reduce el daño que recibe el mago.',
    HP:'Puntos de vida. Al llegar a cero, el mago cae.',
    ACC:'Precisión. Reduce la posibilidad de que el rival active su resistencia al daño.',
    'DMG RES':'Resistencia al daño. Aumenta la probabilidad de reducir el daño de un golpe.',
    'CRIT Rate':'Probabilidad de que un golpe sea crítico.',
    'CRIT DMG':'Daño adicional que causa un golpe crítico.',
    'CRIT RES':'Resistencia al crítico. Reduce la probabilidad de recibir un golpe crítico.',
    SPD:'Velocidad. Determina a qué ritmo se llena la barra de movilidad.',
    PEN:'Penetración. Permite ignorar parte de la DEF del objetivo. Su Endurance contrarresta este efecto.',
    Endurance:'Aguante. Reduce el daño adicional que provoca la PEN enemiga.'
};
const estadosCombate=[
    [/silencio total/i,'Silencio total','Restringe el uso de habilidades del objetivo. El perfil de Undead documenta su duración. Las acciones exactas que bloquea en el lanzamiento siguen sin verificar.'],
    [/\bsilencio\b(?! total)/i,'Silencio','Limita las opciones de ataque del objetivo durante el tiempo indicado. La lista de acciones bloqueadas en Undead sigue sin verificar.'],
    [/sangr/i,'Sangrado','Inflige daño continuo. Mientras esté activo, puede cumplir condiciones como el daño adicional de Wind Slash del Yami capitán.'],
    [/quemadura|quemad[oa]/i,'Quemadura','Inflige daño continuo. Los efectos que piden Quemadura solo se activan si el objetivo conserva ese estado.'],
    [/veneno/i,'Veneno','Inflige daño continuo al objetivo durante los turnos indicados.'],
    [/electrocu/i,'Electrocución','Es un efecto de daño continuo. Cuenta para habilidades que requieren un objetivo con daño continuo.'],
    [/daño continuo/i,'Daño continuo','Daño que sigue aplicándose mientras dura un estado, como Sangrado, Quemadura o Veneno.'],
    [/movilidad/i,'Movilidad','Indica cuánto ha avanzado la barra de turno. Aumentarla acerca la siguiente acción. Reducirla retrasa al objetivo.'],
    [/\b(?:velocidad|SPD)\b/i,'SPD',statInfo.SPD],
    [/barrera/i,'Barrera','Absorbe daño mientras conserve resistencia y siga activa. Una habilidad que elimina la barrera puede retirarla antes de golpear.'],
    [/inmunidad a (?:los )?perjuicios/i,'Inmunidad a perjuicios','Evita que se apliquen nuevos perjuicios mientras está activa. La eliminación de los ya presentes requiere un efecto de limpieza.'],
    [/inmunidad a estados/i,'Inmunidad a estados alterados','Protege contra los estados alterados que cubre el efecto durante su duración.'],
    [/aturd/i,'Aturdimiento','Impide actuar mientras el objetivo permanece aturdido.'],
    [/congela/i,'Congelación','Estado de control que impide actuar al objetivo congelado.'],
    [/provoca/i,'Provocación','Dirige los ataques del objetivo afectado hacia el mago que lo provoca.'],
    [/transforma/i,'Transformación','Altera al objetivo y limita sus acciones durante los turnos indicados.'],
    [/bloqueo de beneficios/i,'Bloqueo de beneficios','Impide que el objetivo reciba nuevos efectos positivos mientras dura.'],
    [/inmunidad (?:a la curación|a curación)|bloqueo de curación/i,'Bloqueo de curación','Impide la recuperación de vida del tipo que indica la habilidad.'],
    [/contraataque/i,'Contraataque','Permite responder a un ataque recibido. La probabilidad y el objetivo dependen de la habilidad que lo concede.'],
    [/robo de vida/i,'Robo de vida','El atacante recupera HP en función del daño que inflige.'],
    [/resuc|resurr/i,'Resurrección','Devuelve al combate a un aliado caído con los HP que indique la habilidad.'],
    [/marca\b/i,'Marca','Identifica al enemigo para habilidades con un bono contra objetivos marcados, como la Skill 1 de Charlotte.'],
    [/fortifica/i,'Fortificación','Reduce el daño que recibe el mago mientras dura el beneficio.'],
    [/incapacit/i,'Incapacitación','Hace más vulnerable al objetivo al daño. El porcentaje de cada nivel en Undead sigue sin verificar.'],
    [/desarme/i,'Desarme','Debilita el daño que puede infligir el objetivo. El valor exacto de cada nivel sigue sin verificar.'],
    [/\bcorte\b/i,'Corte','La pasiva LR de Jack concede este beneficio al usar la Skill 2. Aumenta el ATK y el daño infligido.'],
    [/penetración de (?:la )?DEF|DEF PEN/i,'DEF PEN','Permite ignorar parte de la DEF durante la acción. A diferencia de PEN, Endurance no reduce su efecto.'],
    [/penetración(?! de (?:la )?DEF)|\bPEN\b(?! de)/i,'PEN',statInfo.PEN],
    [/daño crítico|CRIT DMG/i,'CRIT DMG',statInfo['CRIT DMG']],
    [/probabilidad (?:de )?crític|CRIT Rate/i,'CRIT Rate',statInfo['CRIT Rate']],
    [/resistencia (?:al|a los) crític|CRIT RES/i,'CRIT RES',statInfo['CRIT RES']],
    [/resistencia al daño|DMG RES/i,'DMG RES',statInfo['DMG RES']],
    [/\bSP\b/i,'SP','Puntos de especial. Pagan el coste de la especial y del ataque combinado. Quitar SP puede impedir que el objetivo los use.'],
    [/aguante|Endurance/i,'Endurance',statInfo.Endurance],
    [/precisión|\bACC\b/i,'ACC',statInfo.ACC],
    [/\bATK\b/i,'ATK',statInfo.ATK],[/\bMATK\b/i,'MATK',statInfo.MATK],
    [/\bDEF\b/i,'DEF',statInfo.DEF],[/\bHP\b/i,'HP',statInfo.HP],
    [/ataque adicional|golpe adicional/i,'Ataque adicional','Añade un ataque al resolverse la condición indicada.'],
    [/turno (?:extra|adicional)/i,'Turno adicional','Permite actuar de nuevo cuando se cumple la condición.'],
    [/daño infligido/i,'Daño infligido','Modifica el daño que causa quien ataca.'],
    [/daño recibido/i,'Daño recibido','Modifica el daño que sufre el objetivo al ser golpeado.'],
    [/curación recibida/i,'Curación recibida','Modifica cuánta vida recupera quien recibe una cura.'],
    [/duración de (?:los )?perjuicios/i,'Prolongación de perjuicios','Mantiene los efectos negativos que ya tiene el objetivo durante los turnos adicionales indicados.'],
    [/retirar|retira|elimina|limpieza/i,'Eliminación de efectos','Retira únicamente los efectos que menciona la descripción. Comprueba si afecta a un aliado o al enemigo.'],
    [/recarga/i,'Recarga','Turnos que deben pasar para volver a usar la habilidad.'],
    ...[['protección','Protección'],['bendición protectora','Bendición protectora'],['defensa total','Defensa total'],['postura defensiva','Postura defensiva'],['ataque concentrado','Ataque concentrado'],['cadena mágica','Cadena mágica'],['mejora de arma','Mejora de arma']].map(([p,title])=>[new RegExp('\\b'+p+'\\b','i'),title,'La ficha documenta cuándo se aplica este estado. Su funcionamiento detallado en Undead sigue sin verificar.'])
];
function glosarioCombate(texto){
    const terms=estadosCombate.filter(([pattern])=>pattern.test(texto));
    if(!terms.length)return '';
    return '<details class="effect-notes"><summary>Qué significan los efectos</summary><dl>'+terms.map(([,label,description])=>'<dt data-nombre-estado="'+label+'">'+label+'</dt><dd>'+description+'</dd>').join('')+'</dl></details>';
}
