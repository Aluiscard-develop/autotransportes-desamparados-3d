// =====================================================================
// AJUSTES · los números que más se cambian, todos juntos en un solo lugar.
// Cambiá un número, guardá y recargá la página para ver el cambio.
// (Se carga primero, antes que todo el juego.)
// =====================================================================
const AJUSTES = {
  // ----- GRÁFICOS Y RENDIMIENTO -----
  // Cada nivel del menú "🎨 Gráficos". "Automático" empieza en el nivel que le sirve a la PC
  // y, si el juego se pone lento, baja la resolución y después el nivel para que vaya fluido.
  graficos: {
    ultra: {
      resolucion: 2, // nitidez máxima (1 = normal; más alto = más nítido y más pesado)
      sombras: 4096, // tamaño del mapa de sombras (0 = sin sombras)
      sombrasSuaves: true,
      antialias: true, // bordes suaves (se aplica al recargar la página)
      vista: 1, // qué tan lejos se ve (1 = normal; 0.6 = más niebla y menos cosas que dibujar)
      efectos: 1, // cuánta gente, tornados y fuego en el apocalipsis (1 = todo)
    },
    normal: { resolucion: 1.25, sombras: 2048, sombrasSuaves: true, antialias: true, vista: 1, efectos: 1 },
    bajo: { resolucion: 0.85, sombras: 0, sombrasSuaves: false, antialias: false, vista: 0.6, efectos: 0.35 },
    // Modo automático: cuadros por segundo que intenta mantener y qué tan baja puede ir la resolución.
    auto: { fpsMeta: 50, fpsSubir: 57, resolucionMinima: 0.55 },
  },

  // ----- CURVAS (js/juego/01-base.js, CURVAS dice en qué zonas hay curvas y qué tan fuertes) -----
  curvas: {
    empuje: 0.35, // qué tanto te saca la curva hacia afuera (0 = nada, la carretera dobla sola)
  },

  // ----- TRÁFICO -----
  trafico: {
    carros: { ultra: 120, normal: 95, bajo: 55 }, // cuántos carros puede haber cerca (antes eran 60)
    buses: 0.12, // de cada carro nuevo, qué parte es un bus (hay de muchos colores)
    tanques: 0.04, // de cada carro nuevo, qué parte es un tanque de guerra
  },

  // ----- PISTAS NUEVAS Y TANQUES EN TODO EL JUEGO (js/pistas.js) -----
  pistas: {
    altoLoma: 2.4, // qué tan altas son las lomas del motocross (metros)
    lomaCada: 95, // metros entre una loma y la siguiente
    plataSalto: 200, // colones por cada salto en el motocross
    alturaAcantilado: 70, // qué tan alto es el acantilado sobre el mar
    danioAcantilado: 8, // daño si te pegás contra la baranda del acantilado
    tanquesEnTodo: true, // false = sin tanques de guerra a la orilla de la carretera
    tanques: 4, // cuántos tanques a la vez (máximo 6; en gráficos Bajo, menos)
    tanqueDispara: [4, 8], // segundos entre disparos de cada tanque (mínimo, máximo)
    alCamino: 0.25, // de cada disparo, qué parte cae en la carretera (con círculo rojo de aviso)
    danioTanque: 10,
  },

  // ----- TRIKE (ultraligero) -----
  // Si vas volando y le pegás a un carro, el ala se daña: ya no sube y baja despacio hasta el piso.
  // Al aterrizar queda arreglada. (js/juego/13-actualizar.js, busca ALA DAÑADA)
  trike: {
    bajadaAlaRota: 3, // metros por segundo que baja con el ala dañada
    danioAla: 8, // daño extra al pegarle a un carro con el ala (de 100)
  },

  // ----- CAMPO DE GUERRA (zona 49, js/mundo6.js) -----
  campoDeGuerra: {
    tanques: 10, // cuántos tanques hay (mitad de cada lado)
    cadaCuantoDisparan: [2.5, 5], // segundos entre disparos de cada tanque (mínimo, máximo)
    alJugador: 0.25, // de cada disparo, qué parte cae en la carretera cerca de vos (0 a 1)
    danio: 14, // daño de un cañonazo si te agarra (las bombas hacen más)
    radio: 9, // metros alrededor de la explosión que te alcanzan
    avionCada: [12, 20], // segundos entre un avión y el siguiente (mínimo, máximo)
    bombasPorAvion: 7,
    premio: 30000, // colones por cruzar la zona
  },

  // ----- TIENDAS DE CELULARES (js/tiendas.js) -----
  tiendas: {
    premio: 1000, // colones cada vez que pasás frente a una tienda (una vez por tienda en cada vuelta)
  },

  // ----- APOCALIPSIS (js/apocalipsis.js) -----
  // Orden: calma → caos → Tormenta Morada + Tormenta de Fettuccine juntas (con comida gigante, fideos,
  //        salsa Alfredo y la carretera partiéndose) → calma → caos → …
  apocalipsis: {
    juntas: true, // true = la Morada y la de Fettuccine vienen juntas; false = se turnan (una y una)
    primeraCalma: 25, // segundos de calma al empezar
    calma: 120, // segundos de calma entre apocalipsis
    caos: 40, // segundos de caos (tornados y carros rapidísimos)
    morada: 60, // cada cuántos segundos sube de nivel la Tormenta Morada (+₡5000)
    nivelesMorada: 3, // cuántos niveles dura la Tormenta Morada antes de terminar (3 × 60 s = 3 minutos)
    premio: 20000, // colones por sobrevivir la Tormenta Morada entera
    fettuccine: 120, // segundos que dura la Tormenta de Fettuccine (cuando se turnan; juntas dura lo de la Morada)
    premioFettuccine: 15000, // colones por sobrevivir la Tormenta de Fettuccine (juntas: se suma al de la Morada)
    velCarros: { caos: 3, morada: 4, fettuccine: 2 }, // veces más rápido que lo normal
  },

  // ----- LLUVIA DE COMIDA GIGANTE (js/tormenta-comida.js) · cae en las tormentas -----
  tormentaComida: {
    cadaCuanto: [0.5, 1.3], // segundos entre una comida y la siguiente (mínimo, máximo)
    maxComidas: 14, // cuántas comidas puede haber a la vez (en gráficos bajos, menos)
    tamano: [7, 15], // tamaño de la comida gigante en metros (mínimo, máximo)
    velocidadCaida: 55, // metros por segundo
    danio: 16, // daño si te cae encima (de 100)
    radioGolpe: 11, // metros alrededor del impacto que te alcanzan
    segundosEnElSuelo: 0, // cuánto se queda la comida tirada (0 = se queda donde cae hasta que la dejás atrás)
    enEdificios: 0.18, // de cada comida, qué parte cae encima de un edificio y lo rompe (0 a 1)
    albondigasAlCaer: 5, // cuántas albóndigas dispara el plato de espagueti cuando cae
    albondigasCada: [2, 3.5], // después, cada cuántos segundos dispara otra (mínimo, máximo)
    danioAlbondiga: 9, // daño si te pega una albóndiga (de 100)
  },

  // ----- TORMENTA DE FETTUCCINE (js/tormenta-fettuccine.js) · viene junto con la Tormenta Morada -----
  // Las comidas que caen (platos Alfredo, nidos y tiras) usan cadaCuanto, tamano y danio de tormentaComida.
  tormentaFettuccine: {
    fideos: 180, // cuántos fideos caen a la vez en la lluvia (en gráficos Bajo, menos)
    charcoSegundos: 18, // cuánto dura un charco de salsa Alfredo
    deslizar: 5, // qué tan rápido te vas de lado en la salsa (metros por segundo)
    frenoTira: 0.3, // cuánta velocidad te queda después de 1 segundo pegado en una tira (0 a 1)
    danioTira: 3, // daño al enredarte en una tira (de 100)
  },

  // ----- GENERADOR DE TORMENTAS (la computadora de mi casa, js/tormentas-colores.js) -----
  // Los códigos (ROJA, NARANJA, MORADA, ULTRA…) y lo que hace cada uno están en CÓDIGOS en ese archivo.
  generador: {
    duracion: 90, // segundos que dura cada tormenta que prende la computadora (la Morada dura lo suyo)
    despegue: 2.5, // segundos que tarda la máquina en llegar al cielo antes de que empiece la tormenta
    premioUltra: 100000, // colones por sobrevivir la ULTRA PRO MAX APOCALIPSIS
    ritmoUltra: 2, // en la Ultra la comida cae el doble de seguido
    hamburguesaCada: [2, 3.5], // segundos entre hamburguesas del tornado de papas (mínimo, máximo)
    danioTornado: 12, // daño si te agarra el tornado de papas (de 100)
    danioTotopo: 8, // daño si te pega un totopo volador
    gotasJugo: 240, // cuántas gotas de jugo de naranja caen a la vez (en gráficos Bajo, menos)
    avalanchaCada: [35, 60], // segundos entre avalanchas de comida en cualquier tormenta de comida
    avalanchaComidas: 10, // cuántas comidas trae cada avalancha
  },

  // ----- TORMENTA DE LA VIDA REAL (js/tormenta-real.js) · pasa sola en cualquier zona y con el código REAL -----
  tormentaReal: {
    sola: true, // false = solo con la computadora de mi casa
    cadaCuanto: [240, 420], // segundos de juego entre una tormenta y la siguiente (mínimo, máximo)
    duracion: 90, // segundos que dura
    premio: 25000, // colones por sobrevivirla
    tornados: 2, // cuántos tornados a la vez (máximo 2; en gráficos Bajo, menos)
    viento: 2.5, // qué tan fuerte te empuja el viento de lado (metros por segundo)
    caos: 1.5, // cuántos carros por segundo patinan con el viento y el agua
    rayoCada: [3, 7], // segundos entre rayos (mínimo, máximo)
    arbolCada: [8, 14], // segundos entre árboles que se caen en la carretera
    danioRayo: 12,
    danioTornado: 14,
    danioArbol: 10,
  },

  // ----- ACCIDENTES DEL BUS (js/accidentes-bus.js) · solo manejando un bus -----
  accidentes: {
    cisternaCada: [70, 140], // segundos entre camiones cisterna en tu carril (mínimo, máximo)
    velocidadCisterna: 9, // qué tan rápido va el camión cisterna (metros por segundo)
    zonaPlantel: 15, // a qué zona te lleva la ambulancia después del incendio (15 = Terminal de buses)
    pasajerosMinimos: 8, // cuántos pasajeros se bajan del bus incendiado como mínimo (aunque vaya vacío)
    plataPasajero: 500, // colones por cada pasajero que sacás
    sinFrenosCada: [90, 180], // segundos entre una falla de frenos y la siguiente
    sinFrenosSeg: 12, // cuánto dura sin frenos
    acelerarSinFrenos: 1.6, // cuánto se acelera solo el bus sin frenos (metros por segundo cada segundo)
    orilla: 11, // si te salís más de esto del centro de la carretera, te vas al guindo
    plataFrenos: 3000, // colones si aguantás sin frenos sin salirte
  },

  // ----- PARADAS DE BUS (js/juego/13-actualizar.js) -----
  paradas: {
    segundosPorPasajero: 0.8, // cuánto tarda cada pasajero en subir (hay que esperar a que suban todos)
  },

  // ----- DESASTRES (js/desastres.js) -----
  desastres: {
    horasIncendio: 10, // horas DE VERDAD que dura el incendio de la Planta Química (zona 60)
    horasApagado: 2, // horas de verdad que pasan apagado antes de que empiece otro
    accidenteCada: [40, 90], // segundos entre accidentes en la carretera (choques, carros en llamas, explosiones)
    radioExplosion: 25, // metros que alcanza la explosión del camión
    danioExplosion: 20,
    danioChoque: 10, // daño si te metés en un accidente
  },

  // ----- AEROPUERTO Y AVIÓN (js/aeropuerto.js) -----
  aeropuerto: {
    bombaCada: 0.35, // segundos entre bomba y bomba (en modo apocalipsis)
    radioBomba: 12, // metros alrededor de la explosión que mandan a volar los carros
  },

  // ----- TRUCOS Y LOWRIDER (js/trucos.js) -----
  trucos: {
    anguloCaballito: 0.5, // qué tanto se levanta la rueda de adelante en el caballito
    plataCaballito: 150, // colones por cada segundo de caballito (si dura más de 1 segundo)
    salto: 11, // qué tan alto brinca para la voltereta
    plataVoltereta: 2000, // colones por una voltereta perfecta
    plataRizo: 1000, // colones por un rizo volando con el trike
    hidraulicos: 0.42, // segundos entre brinco y brinco del lowrider
    saltoLowrider: 6, // qué tan alto es el brinco grande del lowrider (cada 4 brincos)
    plataLowrider: 300, // colones por cada brinco grande
  },

  // ----- CARRETERA PARTIDA (js/carretera-partida.js) · pasa durante la Tormenta Morada -----
  // Adelante de vos la carretera se raja por la línea del centro y una mitad se hunde.
  carreteraPartida: {
    cadaCuanto: [7, 13], // segundos entre una rajadura y la siguiente (mínimo, máximo)
    distancia: [140, 260], // a cuántos metros adelante de vos se raja (mínimo, máximo)
    largo: [40, 100], // largo del pedazo que se hunde, en metros (mínimo, máximo)
    aviso: 2, // segundos que se ve la raja antes de hundirse
    danio: 20, // daño si te caés en el hueco (de 100)
    maximo: 3, // cuántas puede haber a la vez
  },
};
