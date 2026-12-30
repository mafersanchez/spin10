// Chimera · Laboratorio de criadero — catálogo y parámetros (módulo puro).
// Origen de cada dato: 'acuerdo' (GDD), 'referencia' (valor de prueba que dan los documentos) o 'propuesta'
// (lo puso ingeniería porque los documentos lo dejan abierto). Los nombres y perfiles de especie son provisionales.

export const MODELO = 'criadero-lab-0.7';
export const ATRIBUTOS = ['fuerza', 'velocidad', 'aceleracion', 'agilidad', 'energia', 'resistencia', 'recuperacion'];
export const NOMBRE_ATR = { fuerza: 'Fuerza', velocidad: 'Velocidad', aceleracion: 'Aceleración', agilidad: 'Agilidad', energia: 'Capacidad energética', resistencia: 'Resistencia', recuperacion: 'Recuperación' };
export const CORTO_ATR = { fuerza: 'FUE', velocidad: 'VEL', aceleracion: 'ACE', agilidad: 'AGI', energia: 'ENE', resistencia: 'RES', recuperacion: 'REC' };
export const FAMILIAS = {
  teramorfos: 'Teramorfos', velomorfos: 'Velomorfos', saurimorfos: 'Saurimorfos',
  polipodos: 'Polípodos', quitinomorfos: 'Quitinomorfos', fleximorfos: 'Fleximorfos',
};
export const RAREZAS = { comun: 'Común', poco: 'Poco común', rara: 'Rara', excepcional: 'Legendaria' };
export const COSTE_NOMINAL = { comun: 1, poco: 2, rara: 5, excepcional: 15 };
export const CADENCIAS = { titan: 'Titán (cadencia baja)', errante: 'Errante (cadencia media)', velocista: 'Velocista (cadencia alta)' };
export const TERRENOS_AF = ['tierra', 'hierba', 'hielo', 'arena', 'nieve', 'barro'];
export const CUBIERTAS = ['lisa', 'rayada', 'moteada', 'luminosa']; // dominancia en este orden: la luminosa puede quedar oculta
export const CRESTAS = ['curva', 'recta', 'ausente'];

const CENTRO = { comun: 50, poco: 54, rara: 60, excepcional: 71 };
const ESTAB = { comun: 92, poco: 88, rara: 84, excepcional: 80 };
const MEDIO_RANGO = 11;
// [id, nombre, familia, rareza, desvíos respecto al centro de su rareza, cadencia, terreno, vida, maduración, anatomía]
const T = [
  ['tarno', 'Tarno', 'teramorfos', 'comun', { fuerza: 14, resistencia: 4, velocidad: -10, agilidad: -8 }, 'titan', 'tierra', 80, 14, 'Cuadrúpedo macizo de cuello corto'],
  ['bruco', 'Bruco', 'teramorfos', 'poco', { fuerza: 12, energia: 9, aceleracion: -9, velocidad: -8 }, 'titan', 'barro', 90, 16, 'Cuadrúpedo de carga con joroba'],
  ['oxal', 'Oxal', 'teramorfos', 'rara', { fuerza: 13, resistencia: 8, agilidad: -10, velocidad: -6 }, 'titan', 'nieve', 100, 18, 'Cuadrúpedo de pelaje térmico'],
  ['colosar', 'Colosar', 'teramorfos', 'excepcional', { fuerza: 16, energia: 8, velocidad: -8, agilidad: -9 }, 'titan', 'tierra', 110, 21, 'Coloso de osamenta mineral'],
  ['galbo', 'Galbo', 'velomorfos', 'comun', { velocidad: 14, aceleracion: 6, fuerza: -11, energia: -5 }, 'velocista', 'hierba', 60, 12, 'Corredor de patas largas'],
  ['cierzo', 'Cierzo', 'velomorfos', 'poco', { velocidad: 11, agilidad: 8, fuerza: -10, resistencia: -5 }, 'velocista', 'tierra', 55, 12, 'Corredor de torso estrecho'],
  ['lirio', 'Lirio', 'velomorfos', 'poco', { aceleracion: 13, velocidad: 6, resistencia: -10, energia: -5 }, 'velocista', 'hierba', 50, 11, 'Saltador de tendones largos'],
  ['aurigeo', 'Aurígeo', 'velomorfos', 'excepcional', { velocidad: 17, aceleracion: 9, fuerza: -12, energia: -6 }, 'velocista', 'hierba', 75, 16, 'Corredor de crin luminosa'],
  ['varanco', 'Varanco', 'saurimorfos', 'comun', { recuperacion: 10, energia: 8, aceleracion: -7, agilidad: -5 }, 'errante', 'arena', 85, 15, 'Reptil de cola gruesa'],
  ['escamo', 'Escamo', 'saurimorfos', 'comun', { resistencia: 11, fuerza: 5, velocidad: -7, recuperacion: -4 }, 'errante', 'arena', 90, 15, 'Reptil de placas dorsales'],
  ['basalto', 'Basalto', 'saurimorfos', 'poco', { energia: 13, resistencia: 5, agilidad: -10, aceleracion: -4 }, 'titan', 'tierra', 95, 17, 'Reptil de piel mineral'],
  ['draco', 'Dracolín', 'saurimorfos', 'rara', { aceleracion: 10, energia: 9, resistencia: -8, recuperacion: -4 }, 'velocista', 'arena', 70, 16, 'Reptil de cresta térmica'],
  ['sexto', 'Sexto', 'polipodos', 'comun', { agilidad: 12, fuerza: 5, velocidad: -8, energia: -4 }, 'errante', 'barro', 75, 13, 'Seis patas y lomo bajo'],
  ['ciempe', 'Trocho', 'polipodos', 'poco', { fuerza: 9, agilidad: 9, velocidad: -9, recuperacion: -5 }, 'titan', 'barro', 80, 14, 'Ocho patas prensiles'],
  ['marcha', 'Marchal', 'polipodos', 'rara', { resistencia: 13, energia: 6, aceleracion: -10, velocidad: -3 }, 'errante', 'nieve', 105, 17, 'Seis patas de zancada larga'],
  ['ondo', 'Ondero', 'polipodos', 'comun', { resistencia: 9, recuperacion: 7, aceleracion: -8, fuerza: -4 }, 'errante', 'tierra', 85, 13, 'Seis patas y cuerpo ondulante'],
  ['carabo', 'Cárabo', 'quitinomorfos', 'comun', { fuerza: 11, energia: 6, recuperacion: -9, agilidad: -4 }, 'titan', 'arena', 70, 10, 'Caparazón articulado y cuernos'],
  ['mantis', 'Mántido', 'quitinomorfos', 'poco', { aceleracion: 12, agilidad: 8, energia: -10, resistencia: -5 }, 'velocista', 'hierba', 45, 9, 'Patas delanteras plegadas'],
  ['prisma', 'Prisma', 'quitinomorfos', 'rara', { velocidad: 10, agilidad: 9, fuerza: -9, energia: -5 }, 'velocista', 'hielo', 60, 12, 'Caparazón translúcido'],
  ['escudo', 'Escudero', 'quitinomorfos', 'poco', { fuerza: 8, resistencia: 9, velocidad: -8, aceleracion: -5 }, 'titan', 'tierra', 90, 12, 'Placas dorsales anchas'],
  ['nutrio', 'Nutrio', 'fleximorfos', 'comun', { agilidad: 11, recuperacion: 8, fuerza: -10, resistencia: -4 }, 'errante', 'hielo', 70, 12, 'Cuerpo alargado y membranas'],
  ['anguil', 'Anguilo', 'fleximorfos', 'poco', { recuperacion: 12, agilidad: 6, fuerza: -9, aceleracion: -4 }, 'errante', 'barro', 75, 13, 'Cuerpo serpentino con aletas'],
  ['cinta', 'Cintal', 'fleximorfos', 'rara', { agilidad: 13, velocidad: 6, fuerza: -10, energia: -4 }, 'velocista', 'hielo', 65, 14, 'Cuerpo acintado muy flexible'],
  ['marea', 'Mareante', 'fleximorfos', 'excepcional', { resistencia: 13, recuperacion: 13, fuerza: -9, aceleracion: -8 }, 'errante', 'hielo', 120, 20, 'Cuerpo hidrodinámico de escama nacarada'],
];
export const ESPECIES = Object.fromEntries(T.map(([id, nombre, familia, rareza, dif, cadencia, terreno, vida, maduracion, anatomia]) => [id, {
  id, nombre, familia, rareza, anatomia, cadencia, terreno, vida, maduracion, estabilidad: ESTAB[rareza],
  rangos: Object.fromEntries(ATRIBUTOS.map((k) => { const c = CENTRO[rareza] + (dif[k] || 0); return [k, [c - MEDIO_RANGO, Math.min(100, c + MEDIO_RANGO)]]; })),
}]));

/** Programas: peso de desarrollo por atributo (los favorecidos vienen del GDD §4; los números son propuesta). */
export const PROGRAMAS = {
  fuerza: { nombre: 'Fuerza', intensidad: 1.2, peso: { fuerza: 1, energia: 0.7 } },
  velocidad: { nombre: 'Velocidad', intensidad: 1, peso: { velocidad: 1, aceleracion: 0.7 } },
  resistencia: { nombre: 'Resistencia', intensidad: 1, peso: { resistencia: 1, energia: 0.7 } },
  dinamismo: { nombre: 'Dinamismo', intensidad: 1.1, peso: { agilidad: 1, recuperacion: 0.7 } },
};
/** Perfiles de carrera: pesos para puntuar una formación (propuesta; editables). */
export const PERFILES = {
  fuerza: { nombre: 'Fuerza', peso: { fuerza: 0.4, velocidad: 0.05, aceleracion: 0.1, agilidad: 0.05, energia: 0.2, resistencia: 0.15, recuperacion: 0.05 } },
  velocidad: { nombre: 'Velocidad', peso: { fuerza: 0.05, velocidad: 0.4, aceleracion: 0.25, agilidad: 0.1, energia: 0.1, resistencia: 0.05, recuperacion: 0.05 } },
  resistencia: { nombre: 'Resistencia', peso: { fuerza: 0.1, velocidad: 0.1, aceleracion: 0, agilidad: 0.05, energia: 0.2, resistencia: 0.35, recuperacion: 0.2 } },
  dinamismo: { nombre: 'Dinamismo', peso: { fuerza: 0.1, velocidad: 0.1, aceleracion: 0.2, agilidad: 0.3, energia: 0.05, resistencia: 0.05, recuperacion: 0.2 } },
};
/** Nota fija que exige cada categoría (propuesta). No depende del jugador; la 1 está al alcance de las cuatro primeras bestias. */
export const CATEGORIAS = [20, 30, 40, 50, 60, 70];

/** Compatibilidad entre familias (0–1, simétrica; propuesta). Dentro de la familia: parámetro compatFamilia. */
const CF = { 'teramorfos|velomorfos': 0.6, 'saurimorfos|teramorfos': 0.45, 'polipodos|teramorfos': 0.5, 'quitinomorfos|teramorfos': 0, 'fleximorfos|teramorfos': 0.25,
  'saurimorfos|velomorfos': 0.4, 'polipodos|velomorfos': 0.35, 'quitinomorfos|velomorfos': 0, 'fleximorfos|velomorfos': 0.35, 'polipodos|saurimorfos': 0.45,
  'quitinomorfos|saurimorfos': 0.15, 'fleximorfos|saurimorfos': 0.55, 'polipodos|quitinomorfos': 0.4, 'fleximorfos|polipodos': 0.3, 'fleximorfos|quitinomorfos': 0.1 };
export const claveFam = (a, b) => [a, b].sort().join('|');
export const COMPAT = { ...CF };

/* ---------------- Parámetros ---------------- */
const n = (clave, grupo, nombre, def, min, max, unidad, origen, ayuda = '', extra = {}) => ({ clave, grupo, nombre, def, min, max, unidad, origen, ayuda, ...extra });
const op = (clave, grupo, nombre, def, opciones, origen, ayuda = '') => ({ clave, grupo, nombre, def, opciones, origen, ayuda });
const si = (clave, grupo, nombre, def, origen, ayuda = '') => ({ clave, grupo, nombre, def, booleano: true, origen, ayuda });
const E = { entero: true };
export const PARAMS = [
  n('semanas', 'Calendario', 'Horizonte', 26, 1, 260, 'semanas', 'referencia', 'Ventana de medición, no duración de campaña.', E),
  n('sesionesSemana', 'Calendario', 'Sesiones por semana', 3.5, 0, 7, 'sesiones', 'acuerdo', 'Promedio. 3,5 = tres una semana y cuatro la siguiente. Solo en modo automático.'),
  n('competicionesSemana', 'Calendario', 'De ellas, competiciones', 2, 0, 7, 'sesiones', 'propuesta', 'El resto son programas libres.', E),
  op('programaAuto', 'Calendario', 'Programa', 'mixto', { mixto: 'Mixto (rota los cuatro)', fuerza: 'Fuerza', velocidad: 'Velocidad', resistencia: 'Resistencia', dinamismo: 'Dinamismo' }, 'referencia'),
  n('duracionEstandar', 'Calendario', 'Sesión estándar', 30, 5, 180, 'min', 'propuesta'),
  n('duracionLarga', 'Calendario', 'Sesión larga', 60, 5, 240, 'min', 'propuesta'),
  n('largaCada', 'Calendario', 'Sesión larga cada', 2, 0, 52, 'semanas', 'referencia', '0 = nunca. 2 = semana alterna.', E),
  { clave: 'semanasInactivas', grupo: 'Calendario', nombre: 'Semanas sin actividad', def: '', texto: true, unidad: 'lista', origen: 'referencia', ayuda: 'Números separados por coma, por ejemplo 5, 6.' },
  n('formacion', 'Calendario', 'Bestias por formación', 4, 4, 6, 'bestias', 'acuerdo', '', E),
  op('politicaFormacion', 'Calendario', 'Quién corre', 'mixta', { mejores: 'Las mejores del perfil', fijas: 'Siempre las mismas hasta que se retiren', rotar: 'Las menos gastadas', desarrollo: 'Las promesas por desarrollar', mixta: 'Mitad mejores, mitad promesas' }, 'propuesta'),
  n('constancia', 'Calendario', 'Constancia con las promesas', 60, 0, 200, 'puntos', 'propuesta', 'Cuánto prefiere la rutina terminar a la bestia que ya empezó antes que cambiarla por otra nueva.'),
  n('ejecucion', 'Calendario', 'Ejecución del programa', 100, 0, 100, '%', 'propuesta', 'Pasar de 100 % no da nada.'),
  n('categoria', 'Calendario', 'Categoría de competición', 0, 0, 6, '', 'propuesta', '0 = inscribirse en la más alta que la formación supera. Lo que exige cada categoría es fijo.', E),

  n('poblacionInicial', 'Adquisición', 'Bestias iniciales', 4, 4, 24, 'bestias', 'referencia', 'De especies distintas.', E),
  op('rarezaInicial', 'Adquisición', 'Rareza inicial', 'comun', { comun: 'Comunes', poco: 'Comunes y poco comunes' }, 'propuesta'),
  n('regaloSemana', 'Adquisición', 'Regalo en la semana', 0, 0, 260, 'semana', 'referencia', '0 = sin regalo. Llega al empezar esa semana, con o sin rutina automática.', E),
  n('compraCada', 'Adquisición', 'Compra cada', 0, 0, 52, 'semanas', 'referencia', '0 = sin compras. Llega al empezar cada tercera semana si pones 3, con o sin rutina automática.', E),
  n('mejoraAdquisicion', 'Adquisición', 'Cada adquisición mejora', 25, 0, 100, '% de lo que falta', 'propuesta', 'Cada bestia adquirida tiene más potencial que todas las anteriores: recorta esta parte de la distancia hasta el tope. 0 = apagado.'),
  n('topeAdquisicion', 'Adquisición', 'Tope de esa mejora', 94, 1, 100, 'potencial', 'propuesta', 'Las legendarias no lo tienen: apuntan a 100.'),
  op('politicaCompra', 'Adquisición', 'Qué especie llega', 'nueva', { nueva: 'Una que no tengas, al azar', objetivo: 'La mejor para el objetivo de crianza', longeva: 'La de vida deportiva más larga', estable: 'La más estable, para criar' }, 'propuesta', 'Entre las que no tienes, mientras queden. Una legendaria recién desbloqueada siempre va primero.'),
  si('llegaMadura', 'Adquisición', 'Las adquiridas llegan maduras', true, 'propuesta'),
  si('mercadoRaras', 'Adquisición', 'Mercado de raras abierto', false, 'acuerdo'),
  si('mercadoExcepcionales', 'Adquisición', 'Legendarias abiertas desde el inicio', false, 'acuerdo', 'Si está apagado, se abren al superar una carrera de la nota acordada.'),
  n('legendariasNota', 'Adquisición', 'Legendarias: superar una categoría de nota', 70, 0, 100, 'nota', 'acuerdo', '0 = nunca se desbloquean por carreras.'),
  si('infraCrianza', 'Adquisición', 'Infraestructura: crianza avanzada', false, 'acuerdo', 'Solo hace falta si abres las legendarias desde el inicio.'),
  si('infraInvestigacion', 'Adquisición', 'Infraestructura: investigación genética', false, 'acuerdo', 'Habilita la compra de muestras.'),
  si('infraAlteracion', 'Adquisición', 'Infraestructura: alteración dirigida', false, 'acuerdo'),
  si('infraCompat', 'Adquisición', 'Infraestructura: compatibilidad asistida avanzada', false, 'referencia'),
  n('capacidadMuestras', 'Adquisición', 'Capacidad de muestras', 6, 0, 100, 'muestras', 'propuesta', '', E),
  n('capacidadCriadero', 'Adquisición', 'Capacidad de referencia', 24, 4, 500, 'bestias', 'propuesta', 'Solo para el indicador de exceso; no bloquea.', E),

  n('asistidaDuracion', 'Asistida', 'Duración', 7, 1, 60, 'días', 'acuerdo', '', E),
  n('asistidaBloqueo', 'Asistida', 'Bloqueo de cada progenitor', 2, 0, 60, 'días', 'acuerdo', '', E),
  n('asistidaPlazas', 'Asistida', 'Plazas', 1, 0, 20, 'plazas', 'propuesta', '', E),
  n('asistidaCada', 'Asistida', 'Intento automático cada', 7, 1, 90, 'días', 'propuesta', '', E),
  op('politicaCria', 'Asistida', 'Pareja automática', 'ninguna', { ninguna: 'Sin crianza asistida', mejores: 'Las de mejor potencial visible', cuidada: 'Mejor potencial, evita parientes', diversidad: 'Mezclar especies', consanguinea: 'Buscar parientes (prueba)', azar: 'Al azar' }, 'propuesta'),
  n('mejoraCria', 'Asistida', 'Cada cría mejora', 0, 0, 100, '% de lo que falta', 'propuesta', 'Sobre el promedio de sus progenitores, hasta el mismo tope de las compras. Vale para los dos modos.'),
  op('objetivo', 'Asistida', 'Objetivo de crianza', 'fuerza', { fuerza: 'Perfil fuerza', velocidad: 'Perfil velocidad', resistencia: 'Perfil resistencia', dinamismo: 'Perfil dinamismo', global: 'Promedio general' }, 'propuesta'),
  n('cooldown', 'Asistida', 'Descanso reproductivo', 7, 0, 120, 'días', 'propuesta', 'Desde que termina un proceso. Aplica a los dos modos.', E),
  op('consumoMuestra', 'Asistida', 'La muestra se consume', 'nacimiento', { nacimiento: 'Al nacer una cría viable', intento: 'Al iniciar el intento' }, 'referencia'),
  si('dosMuestras', 'Asistida', 'Permitir cruce de dos muestras', false, 'referencia', 'Experimental, sin aprobar.'),

  si('naturalActiva', 'Natural', 'Reproducción natural', true, 'acuerdo'),
  n('naturalDuracion', 'Natural', 'Duración', 14, 1, 90, 'días', 'acuerdo', '', E),
  n('naturalBloqueo', 'Natural', 'Bloqueo de un progenitor', 7, 0, 90, 'días', 'acuerdo', 'No puede superar la duración.', E),
  n('naturalPermanencia', 'Natural', 'Permanencia en base', 7, 0, 90, 'días', 'acuerdo', 'Correr o ir a campamento la reinicia.', E),
  n('naturalProb', 'Natural', 'Probabilidad por pareja y día', 3, 0, 100, '%', 'propuesta', 'Se multiplica por la compatibilidad.'),
  n('naturalPlazas', 'Natural', 'Plazas', 2, 0, 20, 'plazas', 'referencia', '', E),
  n('naturalCompatMin', 'Natural', 'Compatibilidad mínima', 50, 0, 100, '%', 'propuesta'),

  n('riesgoAsistida', 'Riesgo', 'Gestación de riesgo, asistida', 15, 0, 100, '%', 'referencia'),
  n('riesgoNatural', 'Riesgo', 'Gestación de riesgo, natural', 15, 0, 100, '%', 'referencia'),
  n('riesgoPerdida', 'Riesgo', 'Si hay riesgo: pérdida', 30, 0, 100, '%', 'propuesta', 'Riesgo no es pérdida segura.'),
  n('riesgoRetardo', 'Riesgo', 'Si hay riesgo: retraso', 40, 0, 100, '%', 'propuesta'),
  n('riesgoDanio', 'Riesgo', 'Si hay riesgo: daño en atributos', 15, 0, 100, '%', 'propuesta', 'Lo que falte hasta 100 % es sin consecuencias.'),
  n('riesgoDias', 'Riesgo', 'Días extra por retraso', 5, 0, 60, 'días', 'propuesta', '', E),
  n('danioMin', 'Riesgo', 'Daño mínimo (riesgo o parentesco)', 5, 0, 100, '%', 'propuesta'),
  n('danioMax', 'Riesgo', 'Daño máximo (riesgo o parentesco)', 15, 0, 100, '%', 'propuesta'),

  n('compatEspecie', 'Compatibilidad', 'Misma especie', 95, 0, 100, '%', 'propuesta'),
  n('compatFamilia', 'Compatibilidad', 'Misma familia', 75, 0, 100, '%', 'propuesta'),
  n('compatBonoInfra', 'Compatibilidad', 'Mejora con infraestructura avanzada', 25, 0, 100, 'puntos', 'propuesta', 'No convierte en viable un cruce con 0 %.'),
  op('modoEstabilidad', 'Compatibilidad', 'Efecto de la estabilidad', 'suave', { suave: 'Curva suave', umbrales: 'Bandas del GDD' }, 'referencia'),
  n('consanguinidad', 'Compatibilidad', 'Riesgo por parentesco', 2, 0, 10, '× F', 'propuesta', 'Probabilidad de daño = este valor × parentesco. Hermanos (0,25) = 50 %.'),
  n('consanguinidadEstab', 'Compatibilidad', 'Parentesco: pérdida de estabilidad', 0, 0, 100, 'puntos × F', 'propuesta', 'Apagado para no castigar dos veces lo mismo.'),

  n('mutacion', 'Genética', 'Mutación por componente', 2, 0, 100, '%', 'propuesta'),
  n('mutacionTam', 'Genética', 'Tamaño de la mutación', 8, 0, 50, 'puntos', 'propuesta', 'Desviación típica sobre el componente.'),
  n('dispersion', 'Genética', 'Variación al heredar', 1.5, 0, 20, 'puntos', 'propuesta', 'Con estabilidad 100. Crece al bajar la estabilidad.'),
  n('variedadInterna', 'Genética', 'Variedad de componentes', 10, 0, 40, 'puntos', 'propuesta', 'Cuánto difieren los componentes dentro de un ejemplar adquirido.'),
  n('margenEspecie', 'Genética', 'Margen sobre el rango de especie', 4, 0, 40, 'puntos', 'propuesta', 'Cuánto puede superar una cría el límite natural.'),
  n('envolventeHibrida', 'Genética', 'Envolvente híbrida', 50, 0, 100, '%', 'propuesta', '0 = techo promedio de sus especies; 100 = el mejor techo de ellas en cada atributo.'),
  n('techo', 'Genética', 'Techo común', 100, 1, 100, 'puntos', 'referencia'),
  n('correlacion', 'Genética', 'Compensación entre opuestos', 40, 0, 100, '%', 'propuesta', 'Lo que pasa del umbral en un atributo resta esta parte a su opuesto.'),
  n('correlacionDesde', 'Genética', 'Umbral de compensación', 75, 0, 100, 'puntos', 'propuesta'),
  n('rangoVisible', 'Genética', 'Ancho del rango visible', 16, 0, 100, 'puntos', 'propuesta'),
  n('estabVariacion', 'Genética', 'Variación de estabilidad', 4, 0, 40, 'puntos', 'propuesta'),
  n('estabEspecies', 'Genética', 'Estabilidad: cruce entre especies', -6, -100, 0, 'puntos', 'propuesta'),
  n('estabFamilias', 'Genética', 'Estabilidad: cruce entre familias', -14, -100, 0, 'puntos', 'propuesta'),

  n('alterMax', 'Alteración', 'Mejora máxima', 15, 0, 15, '%', 'acuerdo', 'Hasta +15 % relativo.'),
  n('alterDanioProb', 'Alteración', 'Probabilidad de daño', 50, 0, 100, '%', 'propuesta'),
  n('alterDanioMin', 'Alteración', 'Daño mínimo', 10, 0, 100, '%', 'acuerdo'),
  n('alterDanioMax', 'Alteración', 'Daño máximo', 20, 0, 100, '%', 'acuerdo'),
  n('alterAtributos', 'Alteración', 'Atributos dañados', 2, 1, 6, '', 'propuesta', '', E),
  n('alterEstab', 'Alteración', 'Efecto en estabilidad', -3, -100, 0, 'puntos', 'propuesta'),
  si('alterAuto', 'Alteración', 'Alterar en los intentos automáticos', false, 'propuesta', 'Requiere la infraestructura.'),

  n('actualCria', 'Desarrollo', 'Desarrollo al nacer', 35, 0, 100, '% del potencial', 'propuesta'),
  n('actualAdquirida', 'Desarrollo', 'Desarrollo al adquirirla', 50, 0, 100, '% del potencial', 'propuesta'),
  n('umbralGeneral', 'Desarrollo', 'Desarrollo general libre', 95, 0, 100, '% del potencial', 'propuesta'),
  n('presupuestoAvanzado', 'Desarrollo', 'Presupuesto avanzado', 40, 0, 100, '% del tramo avanzado', 'propuesta', '100 = sin especialización: todo llega al máximo.'),
  n('gananciaSesion', 'Desarrollo', 'Ganancia por sesión', 1.6, 0, 30, 'puntos', 'propuesta', 'En el atributo principal del programa.'),
  n('gananciaOtros', 'Desarrollo', 'Peso de los demás atributos', 0.15, 0, 1, '×', 'propuesta'),
  n('recursosSesion', 'Desarrollo', 'Puntos de entrenamiento por sesión', 4, 0, 100, 'puntos', 'propuesta', 'Se suman a lo que cada bestia gana por correr. No se gastan en nada más.'),
  op('politicaRecursos', 'Desarrollo', 'Reparto de los puntos', 'formacion', { formacion: 'Solo: entre las que corrieron', mejor: 'Solo: a la de mejor futuro', parejo: 'Solo: a la menos desarrollada', ninguno: 'Los reparto yo' }, 'propuesta', 'Se hace al terminar cada carrera.'),
  n('experienciaMax', 'Desarrollo', 'Ventaja máxima por experiencia', 5, 0, 50, '%', 'propuesta'),
  n('experienciaRitmo', 'Desarrollo', 'Competiciones para dos tercios', 15, 1, 200, 'competiciones', 'propuesta'),

  n('campPlazas', 'Campamento', 'Plazas', 2, 0, 20, 'plazas', 'propuesta', '', E),
  n('campDias', 'Campamento', 'Duración por defecto', 14, 7, 21, 'días', 'acuerdo', 'De 7 a 21 días.', E),
  n('campGanancia', 'Campamento', 'Ganancia por día', 0.8, 0, 10, 'puntos', 'propuesta', 'Correr debe desarrollar bastante más: con estos valores, unas 4 veces por semana. Para una bestia de potencial 50; crece con el potencial. Repartida en general; toda al foco si es específica.'),
  si('campJuvenil', 'Campamento', 'Las juveniles pueden ir', true, 'propuesta', 'No pueden correr ni criar hasta madurar, pero sí entrenar.'),
  n('campBonoJuvenil', 'Campamento', 'Bono de las juveniles', 100, 0, 400, '% más', 'propuesta', 'Se suma a la ganancia si la bestia todavía no había madurado al entrar.'),
  n('campVida', 'Campamento', 'Vida deportiva que recupera', 10, 0, 100, '% de su vida por semana', 'propuesta', 'Solo devuelve vida ya gastada.'),
  n('campVidaTope', 'Campamento', 'Tope de vida recuperada', 15, 0, 300, '% de su vida', 'propuesta', 'En toda la carrera de la bestia. Con 30, el equipo aguanta sin criar y las crías dejan de hacer falta.'),
  si('campAuto', 'Campamento', 'Enviar automáticamente', false, 'referencia'),
  op('politicaCampamento', 'Campamento', 'A quién envía la rutina', 'mixta', { mixta: 'Juveniles y luego las mejores gastadas', juveniles: 'Solo juveniles', veteranas: 'Solo las mejores gastadas', desarrollo: 'Juveniles y luego las menos desarrolladas' }, 'propuesta'),

  n('factorVida', 'Vida deportiva', 'Duración de la vida deportiva', 0.65, 0.1, 5, '× especie', 'propuesta', 'Con 3,5 sesiones por semana, 0,65 retira hacia la semana 16 a la que corre siempre.'),
  n('premioRetiro', 'Vida deportiva', 'Puntos al retirarse una bestia', 30, 0, 200, 'puntos', 'acuerdo', 'Van a la bestia que elijas.'),
  n('premioVida', 'Vida deportiva', 'Vida usada para dar esos puntos', 50, 0, 100, '%', 'propuesta', 'Evita criar y retirar solo para cobrar los puntos.'),
  si('premioAuto', 'Vida deportiva', 'La rutina elige a quién dárselos', false, 'propuesta', 'Para simular muchas semanas sin decidir uno por uno.'),
  n('vidaUnica', 'Vida deportiva', 'Vida igual para todas', 0, 0, 1000, 'carga', 'referencia', '0 = la de cada especie. Pruebas: 35, 70, 120.'),
  op('vidaHibrida', 'Vida deportiva', 'Vida de los híbridos', 'media', { media: 'Promedio de sus especies', menor: 'La menor', mayor: 'La mayor' }, 'propuesta'),
  n('cargaLibre', 'Vida deportiva', 'Desgaste del programa libre', 50, 0, 100, '% de la carga', 'propuesta'),
  n('factorMaduracion', 'Vida deportiva', 'Maduración', 1, 0, 10, '× especie', 'propuesta'),
];
export const PARAM = Object.fromEntries(PARAMS.map((p) => [p.clave, p]));
export const GRUPOS = [...new Set(PARAMS.map((p) => p.grupo))];
export const OPUESTOS = [['fuerza', 'velocidad'], ['resistencia', 'aceleracion'], ['energia', 'agilidad']];

export const clonar = (o) => JSON.parse(JSON.stringify(o));
export function configBase(o = {}) {
  return { id: 'REFERENCIA', nombre: 'Referencia', descripcion: '', semilla: 1, p: { ...Object.fromEntries(PARAMS.map((p) => [p.clave, p.def])), ...(o.p || {}) },
    compat: { ...COMPAT }, programas: clonar(PROGRAMAS), perfiles: clonar(PERFILES), categorias: [...CATEGORIAS], especies: clonar(ESPECIES), ...Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'p')) };
}
const fin = (v) => typeof v === 'number' && Number.isFinite(v);
export function validarConfig(c) {
  const e = [], err = (ruta, mensaje) => e.push({ ruta, mensaje });
  if (!c || typeof c !== 'object' || !c.p) return [{ ruta: '', mensaje: 'La configuración no tiene parámetros.' }];
  if (!Number.isInteger(c.semilla) || c.semilla < 0) err('semilla', 'La semilla debe ser un entero positivo.');
  for (const d of PARAMS) {
    const v = c.p[d.clave];
    if (d.opciones) { if (!Object.hasOwn(d.opciones, v)) err(d.clave, `${d.nombre}: opción desconocida.`); }
    else if (d.booleano) { if (typeof v !== 'boolean') err(d.clave, `${d.nombre}: debe ser sí o no.`); }
    else if (d.texto) { if (typeof v !== 'string' || !/^[\d\s,]*$/.test(v)) err(d.clave, `${d.nombre}: usa números separados por coma.`); }
    else if (!fin(v) || v < d.min || v > d.max || (d.entero && !Number.isInteger(v))) err(d.clave, `${d.nombre}: ${d.entero ? 'entero ' : ''}entre ${d.min} y ${d.max}.`);
  }
  const p = c.p, par = (a, b, t) => { if (fin(p[a]) && fin(p[b]) && p[a] > p[b]) err(a, t); };
  par('naturalBloqueo', 'naturalDuracion', 'El bloqueo natural no puede superar su duración.');
  par('asistidaBloqueo', 'asistidaDuracion', 'El bloqueo asistido no puede superar su duración.');
  par('danioMin', 'danioMax', 'El daño mínimo supera al máximo.');
  par('alterDanioMin', 'alterDanioMax', 'El daño mínimo de la alteración supera al máximo.');
  par('competicionesSemana', 'sesionesSemana', 'Hay más competiciones que sesiones.');
  if (p.riesgoPerdida + p.riesgoRetardo + p.riesgoDanio > 100) err('riesgoPerdida', 'Pérdida, retraso y daño suman más de 100 %.');
  for (const k of Object.keys(COMPAT)) if (!fin(c.compat?.[k]) || c.compat[k] < 0 || c.compat[k] > 1) err('compat', `Compatibilidad ${k}: entre 0 y 100 %.`);
  for (const [t, ref] of [['programas', PROGRAMAS], ['perfiles', PERFILES]]) for (const k of Object.keys(ref)) {
    const w = c[t]?.[k]?.peso;
    if (!w || typeof w !== 'object' || !Object.entries(w).every(([a, v]) => ATRIBUTOS.includes(a) && fin(v) && v >= 0) || !Object.values(w).some((v) => v > 0)) err(t, `${ref[k].nombre}: pesos inválidos.`);
  }
  for (const k of Object.keys(PROGRAMAS)) if (!(c.programas?.[k]?.intensidad > 0)) err('programas', `${PROGRAMAS[k].nombre}: intensidad inválida.`);
  if (!Array.isArray(c.categorias) || c.categorias.length !== 6 || !c.categorias.every(fin)) err('categorias', 'Deben ser seis categorías.');
  if (!c.especies || typeof c.especies !== 'object' || Object.keys(c.especies).length < 4) err('especies', 'Hacen falta al menos cuatro especies.');
  else for (const [id, s] of Object.entries(c.especies)) {
    if (s?.id !== id || typeof s.nombre !== 'string' || !Object.hasOwn(FAMILIAS, s.familia) || !Object.hasOwn(RAREZAS, s.rareza) || !Object.hasOwn(CADENCIAS, s.cadencia) || !TERRENOS_AF.includes(s.terreno)) { err('especies', `${id}: datos de especie inválidos.`); continue; }
    if (!(s.vida > 0) || !(s.maduracion >= 0) || !(s.estabilidad >= 0 && s.estabilidad <= 100)) err('especies', `${s.nombre}: vida, maduración o estabilidad inválidas.`);
    for (const k of ATRIBUTOS) { const r = s.rangos?.[k]; if (!Array.isArray(r) || !fin(r[0]) || !fin(r[1]) || r[0] < 0 || r[1] > 100 || r[0] > r[1]) err('especies', `${s.nombre}: rango de ${NOMBRE_ATR[k]} inválido.`); }
  }
  return e;
}

/* ---------------- Escenarios listos ---------------- */
const esc = (id, nombre, descripcion, p = {}) => ({ id, nombre, descripcion, p });
const META = { regaloSemana: 1, compraCada: 6, mejoraAdquisicion: 30, mejoraCria: 30, politicaCria: 'cuidada', asistidaPlazas: 2, compatFamilia: 70, campPlazas: 5, campAuto: true };
/** Administradores de crianza: cada uno toma todas las decisiones del criadero. Ninguno gana en todo (tests/administradores.test.mjs). */
const DECISIONES = { politicaFormacion: 'mixta', constancia: 60, politicaCria: 'cuidada', naturalActiva: true, mejoraCria: 30, campAuto: true, politicaCampamento: 'mixta', compraCada: 6, politicaCompra: 'nueva', politicaRecursos: 'formacion', premioAuto: true };
const adm = (nombre, lema, fuerte, debil, p) => ({ nombre, lema, fuerte, debil, p: { ...DECISIONES, ...p } });
export const ADMINISTRADORES = {
  equilibrado: adm('Equilibrado', 'Mitad estrellas, mitad promesas. Cría, compra y entrena sin descuidar nada.', 'El nivel más alto al final del año.', 'No destaca en nada antes.', {}),
  competitivo: adm('Competitivo', 'Pocas bestias y todas a ganar. No cría: compra a la mejor y le da todos los puntos.', 'Llega antes a las legendarias.', 'Casi no tiene relevo: el equipo baja cuando se retira una estrella.', { constancia: 120, politicaCria: 'ninguna', naturalActiva: false, politicaCampamento: 'veteranas', politicaCompra: 'objetivo', politicaRecursos: 'mejor' }),
  cantera: adm('Cantera', 'Corren las jóvenes con más futuro. Nadie se gasta.', 'El equipo nunca retrocede y tiene muchas bestias fuertes.', 'Es el que más tarda en abrir las legendarias.', { politicaFormacion: 'desarrollo', politicaCompra: 'estable' }),
  linaje: adm('Linaje', 'Una sola familia, generación tras generación. No compra y sus crías mejoran más.', 'No necesita comprar: cada generación supera a la anterior.', 'Ninguna legendaria llega al criadero, y termina el año algo por debajo.', { compraCada: 0, mejoraCria: 50 }),
};
/** Administrador que corresponde a unos parámetros, o null si alguien cambió una decisión a mano. */
export const administradorDe = (p) => Object.keys(ADMINISTRADORES).find((k) => Object.entries(ADMINISTRADORES[k].p).every(([c, v]) => p[c] === v)) || null;
export function conAdministrador(cfg, id) { if (!Object.hasOwn(ADMINISTRADORES, id)) throw new Error('Administrador desconocido.'); const c = clonar(cfg); Object.assign(c.p, ADMINISTRADORES[id].p); return c; }
/** Estrategias de juego sobre la progresión objetivo: quién corre, quién entrena, quién cría y a quién se compra. */
const est = (id, nombre, descripcion, p) => esc(id, 'Historia · ' + nombre, descripcion, { ...META, semanas: 52, premioAuto: true, ...p });
export const ESTRATEGIAS = [
  est('H-EQUILIBRIO', 'El criadero equilibrado', 'Corren dos de las mejores y dos promesas, entrenan juveniles y veteranas, cría cuidada y compras variadas.', {}),
  est('H-ESTRELLAS', 'La cuadra de estrellas', 'Corren siempre las mismas. Nadie entrena ni cría.', { politicaFormacion: 'fijas', politicaCria: 'ninguna', naturalActiva: false, campAuto: false }),
  est('H-COMPRADORA', 'El equipo comprado', 'Corren las mejores, van a campamento las gastadas, nadie cría y se compra la mejor para el objetivo.', { politicaFormacion: 'mejores', politicaCria: 'ninguna', naturalActiva: false, politicaCampamento: 'veteranas', politicaCompra: 'objetivo' }),
  est('H-VIVERO', 'El vivero', 'Corren las promesas, entrenan solo juveniles, cría cuidada y se compran especies estables.', { politicaFormacion: 'desarrollo', politicaCampamento: 'juveniles', politicaCompra: 'estable' }),
  est('H-VETERANAS', 'Las veteranas', 'Corren las mejores, van a campamento las gastadas y se compran especies de vida larga.', { politicaFormacion: 'mejores', politicaCampamento: 'veteranas', politicaCompra: 'longeva' }),
  est('H-LINAJE', 'El linaje propio', 'Sin regalo ni compras: todo sale de las cuatro primeras.', { regaloSemana: 0, compraCada: 0 }),
  est('H-DESCANSADAS', 'Nadie se gasta', 'Corren siempre las menos gastadas, para no perder a ninguna.', { politicaFormacion: 'rotar' }),
];
export const PRESETS = [
  esc('PROGRESION', 'Progresión objetivo', '3,5 sesiones por semana, compras cada 6 semanas y crías que mejoran a sus progenitores. Metas: potencial en 12 a 14 semanas, retiro hacia la 16, nivel 70 en la 26, 90 % de madurez en la 52.', { ...META, premioAuto: true }),
  esc('COMPRAS-3', 'Compras cada 3 semanas (comparación)', 'La misma progresión sostenida solo con compras: criar casi no aporta.', { regaloSemana: 1, compraCada: 3, politicaCria: 'cuidada', asistidaPlazas: 2, compatFamilia: 70, campPlazas: 5, campAuto: true }),
  esc('REFERENCIA', 'Referencia: cuatro bestias, sin crianza asistida', 'Población mínima con reproducción natural activa. Sirve de control.'),
  esc('EXPLORATORIO', 'Exploratorio: regalo y compras', 'Regalo en la semana 1 y compra cada 3 semanas, como el simulador exploratorio.', { regaloSemana: 1, compraCada: 3 }),
  esc('CRIANZA', 'Crianza asistida cuidada', 'Compras y un cruce asistido por semana que evita parientes.', { regaloSemana: 1, compraCada: 3, politicaCria: 'cuidada', asistidaPlazas: 2, semanas: 52 }),
  esc('ALTERACION', 'Alteración en cada cruce', 'Prueba de acumulación: alteración dirigida en todos los intentos.', { regaloSemana: 1, compraCada: 3, politicaCria: 'cuidada', asistidaPlazas: 2, infraAlteracion: true, alterAuto: true, semanas: 52 }),
  esc('ENDOGAMIA', 'Criadero cerrado entre parientes', 'Sin compras y buscando parientes.', { politicaCria: 'consanguinea', asistidaPlazas: 2, semanas: 52 }),
  esc('CORTA', 'Vida deportiva corta (35)', 'Todas duran 35 de carga.', { vidaUnica: 35, regaloSemana: 1, compraCada: 3, politicaCria: 'cuidada', asistidaPlazas: 2, semanas: 52 }),
  esc('AUSENCIA', 'Un mes sin entrenar', 'Semanas 9 a 12 sin actividad.', { semanasInactivas: '9,10,11,12', regaloSemana: 1, compraCada: 3, politicaCria: 'cuidada', asistidaPlazas: 2 }),
  ...ESTRATEGIAS,
];
export const configDe = (id) => { const x = PRESETS.find((q) => q.id === id) || PRESETS.find((q) => q.id === 'REFERENCIA'); return configBase(clonar(x)); };
