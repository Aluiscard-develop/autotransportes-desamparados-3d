# 🛠 Cómo colaborar

¡Cualquier persona puede proponer mejoras! No hace falta instalar nada ni saber mucho de programación.

## Opción 1: proponer una idea o reportar un error

1. Entra a la pestaña [**Issues**](../../issues) y toca **New issue**.
2. Elige **💡 Idea** o **🐞 Error** y llena el formulario.

## Opción 2: cambiar el código desde el navegador

1. Abre el archivo que quieres cambiar, por ejemplo [js/juego/15-policia.js](js/juego/15-policia.js).
2. Toca el **lápiz ✏️** (arriba a la derecha). GitHub crea automáticamente tu propia copia (un *fork*).
3. Haz el cambio y toca **Commit changes…** → **Propose changes**.
4. Toca **Create pull request**. Revisamos el cambio, y cuando lo aprobamos aparece en el juego en un par de minutos.

> Para editar con un editor completo, presiona la tecla **`.`** (punto) en la página del repositorio. Se abre VS Code en el navegador.

## Opción 3: con Git en tu computadora

```bash
git clone https://github.com/<tu-usuario>/autotransportes-desamparados-3d.git
cd autotransportes-desamparados-3d
# abre index.html en el navegador, cambia el código y recarga la página
git checkout -b mi-mejora
git commit -am "Describe tu mejora"
git push origin mi-mejora   # y luego abre el pull request en GitHub
```

## Los números que más se cambian: `js/ajustes.js`

Antes de buscar en el código, mirá [js/ajustes.js](js/ajustes.js): ahí están juntos los niveles de
gráficos (resolución, sombras, niebla, cuánta gente sale en el apocalipsis), cuánto dura cada fase
del apocalipsis, la comida gigante y la carretera partida. El modo **Automático** de gráficos está en
[js/rendimiento.js](js/rendimiento.js).

## Cómo está partido el juego (`js/juego/`)

El juego base está partido en 18 archivos chicos, uno por tema. `index.html` los carga en orden
(01, 02, 03…) y todos comparten las mismas variables: un archivo puede usar lo que creó uno anterior.
Si agregás un archivo nuevo, ponelo en `index.html` en el lugar que le toca.

| Archivo | Qué tiene |
|---|---|
| [`01-base.js`](js/juego/01-base.js) | utilidades ($, setH, R), cantidad de zonas (NZ) y PENDIENTES Y BAJADAS (RELIEVE) |
| [`02-escena.js`](js/juego/02-escena.js) | renderizador, cámara, cielo, sol, nubes, lluvia y suelo |
| [`03-paisaje.js`](js/juego/03-paisaje.js) | texturas, calles, árboles, casas, montañas, postes y los tramos que se reciclan (scatter) |
| [`04-bus.js`](js/juego/04-bus.js) | el bus: carrocería, parabrisas, luces y pinturas (SK, applySkin) |
| [`05-vehiculos.js`](js/juego/05-vehiculos.js) | los demás vehículos que se pueden manejar (mkV 4 a 21, Oruga turbo) |
| [`06-manejo-y-tuning.js`](js/juego/06-manejo-y-tuning.js) | velocidad y manejo de cada vehículo (PVS), piezas del garaje (PARTS) y setVeh |
| [`07-bus-interior.js`](js/juego/07-bus-interior.js) | interior del bus: tablero, piso, asientos, pasajeros y ruedas |
| [`08-trafico.js`](js/juego/08-trafico.js) | carros del tráfico (mkCar), ambulancia, accidentes, botes y paradas (mkStop) |
| [`09-rotonda.js`](js/juego/09-rotonda.js) | Rotonda de La Y Griega y el McDonald's |
| [`10-zonas.js`](js/juego/10-zonas.js) | nombres de las zonas (ZN), torres, peaje, túneles, trenes, ciudades, puentes y rampas |
| [`11-controles-y-sonido.js`](js/juego/11-controles-y-sonido.js) | estado del juego, teclado y botones táctiles, sonidos (motor, bocina, timbre) |
| [`12-menu.js`](js/juego/12-menu.js) | empezar (start), garaje y tuning, menú, guardar partida y gráficos (applyGfx) |
| [`13-actualizar.js`](js/juego/13-actualizar.js) | lo que pasa en cada cuadro: manejo, choques, paradas, cámara y HUD (función upd) |
| [`14-optimizacion.js`](js/juego/14-optimizacion.js) | liberar memoria, congelar el escenario estático y efectos por cuadro (gfxTick) |
| [`15-policia.js`](js/juego/15-policia.js) | MULTAS Y POLICÍA |
| [`16-vara-blanca.js`](js/juego/16-vara-blanca.js) | CARRETERA A VARA BLANCA (zona 8): salida de montaña, derrumbe y presa |
| [`17-ruta-montana.js`](js/juego/17-ruta-montana.js) | RUTA DE MONTAÑA A VARA BLANCA (150 km): curvas, precipicios, bombas, volcanes y puente |
| [`18-bucle.js`](js/juego/18-bucle.js) | el bucle principal: actualiza y dibuja cada cuadro |

## Dónde está cada cosa en `js/juego/`

Busca estos comentarios (Ctrl+F) en el archivo indicado para llegar rápido:

| Busca | En | Para cambiar |
|---|---|---|
| `PENDIENTES Y BAJADAS` | `01-base` | En qué zonas hay lomas, qué tan altas son y cuántas por km (`RELIEVE`) |
| `CARRETERA A VARA BLANCA` | `16-vara-blanca` | La salida de montaña: forma del camino (`VB`), altura del paso (`VB_ALTURA`), derrumbe y presa |
| `RUTA DE MONTAÑA A VARA BLANCA` | `17-ruta-montana` | Los 150 km: curvas y alturas del camino, precipicios (`mK`), barandas, bombas (`M_BOMBAS`), parques (`M_PARQUES`), volcanes (`M_VOLCANES`) y el puente del km 44 (`PUENTE`) |
| `Oruga turbo` | `05-vehiculos` | El vehículo de orugas con alerón (modelo; su manejo está al final de `const PVS`) |
| `MULTAS Y POLICÍA` | `15-policia` | Límite de velocidad, monto de las multas, velocidad de la patrulla |
| `AMBULANCIA` | `08-trafico` | El modelo de la ambulancia y sus luces |
| `// cielo` | `02-escena` | El cielo, el sol y las estrellas |
| `function tree` / `function house` / `function mount` | `03-paisaje` | Árboles, casas y montañas |
| `function mkCar` | `08-trafico` | Los carros del tráfico |
| `// autobus` y `Carrocería` | `04-bus` · `07-bus-interior` | El bus, su parabrisas y su interior |
| `const PVS` | `06-manejo-y-tuning` | Velocidad, aceleración y manejo de cada vehículo |
| `const PARTS` | `06-manejo-y-tuning` | Las piezas de tuning del garaje |
| `const ZN` | `10-zonas` | Los nombres de las zonas (las 5 nuevas se agregan en `js/mundo.js`) |
| `const NZ` | `01-base` | Cuántas zonas tiene el recorrido antes de repetirse (50) |
| `function multa` | `15-policia` | Lo que hace la policía (ahora regala plata) |
| `function end` | `12-menu` | Qué pasa cuando el vehículo se destroza (ahora queda como nuevo) |
| `const JAM` | `03-paisaje` | Dónde hay presas |
| `OPTIMIZACIÓN` | `14-optimizacion` | Liberar memoria y congelar el escenario estático |

## Dónde está cada cosa en `js/mundo.js`

| Busca | Para cambiar |
|---|---|
| `NEGOCIOS` | Cómo se ven KFC, McDonald's, Dunkin', Burger King, bomberos, hospital, oficinas y fábricas |
| `LOTES POR TODO EL JUEGO` | En qué zonas aparecen los negocios (`ZONAS_LOTE`) y cuáles salen (`elegirNegocio`) |
| `VEHÍCULOS NUEVOS` | Camión de bomberos, tráiler, buses (`BUSES`) y taxis; qué sale en cada zona (`vehNuevo`) |
| `ZONA 19 · NUEVA YORK` | Rascacielos, calles, metro, terminal, Estatua de la Libertad |
| `ZONA 20 · PARQUE INDUSTRIAL` | Campus de Intel, AMD, Microsoft y Windows, contenedores, tren de carga |
| `ZONA 21 · FRONTERA` | Migración, aduana, banderas (`BANDERAS`) |
| `ZONA 22 · AUTOPISTA NUEVA` | La autopista alterna sin presa |
| `ZONA 23 · NACIONES` | La Rotonda de las Naciones |
| `SAN JOSÉ · BOMBEROS Y HOSPITAL` | Dónde están la estación y el hospital (`Z_ESTACION`, `Z_HOSPITAL`) |
| `EMERGENCIAS` | Ambulancia y camión de bomberos para manejar, el incendio (`INC`: dónde está y cuánto mide), la presa de 5 km (`INC.presa`), el carril de emergencia (`cocheTick`), el agua y los heridos |
| `CUADRO A CUADRO` | Los trenes que se mueven y el sello de Migración |

## Dónde está cada cosa en `js/mundo2.js`

| Busca | Para cambiar |
|---|---|
| `ZONA 24 · RUTA DE LA MUERTE` | Avisos, cruces, barandas y antenas (la neblina está en `js/juego/13-actualizar.js`, busca `zl == 24`) |
| `ZONA 25 · FLORENCIO DEL CASTILLO` | El plantel de RECOPE y su incendio (`RECOPE`: dónde está, la presa) |
| `ZONA 26 · PUNTARENAS` | Playa, mar, muelle, crucero, ferrys, botes y hoteles (`HOTELES`) |
| `ZONA 27 · VOLCANES` | Dónde está cada volcán (`volcan(...)`) y los letreros de parques nacionales |
| `ZONA 28 · CHICAGO` · `ZONA 29 · MINNESOTA` · `ZONA 30 · NUEVA JERSEY` · `ZONA 31 · PANAMÁ` | Cada ciudad |
| `SUPER DIESEL` | El modelo y el manejo del Super Diesel |
| `TRÁFICO NUEVO` | Motos, pickups, cisternas, mezcladoras y grúas, y qué tan seguido salen |

## Dónde está cada cosa en `js/mundo3.js`

| Busca | Para cambiar |
|---|---|
| `WALMART Y CARL'S JR` | Cómo se ven los dos negocios (qué tan seguido salen: `elegirNegocio` en `js/mundo.js`) |
| `ROTONDA LA Y GRIEGA · OBRAS` | Grúa, excavadora, conos, barreras y trabajadores de la rotonda |
| `CARRILES EXTERNOS` | Forma de los carriles que rodean la rotonda (`CTRL`) y su ancho (`CARRIL_ANCHO`) |
| `ESTACIONES REMODELADAS` | Las estaciones de la rotonda (la parada normal es `mkStop` en `js/juego/08-trafico.js`) |
| `ZONA 32 · TERMINAL LUMACA` | La terminal, sus andenes y el premio del ANDÉN 1 (`TERM`) |
| `PAÍSES UNIDOS` | Los países (`PAISES_UNIDOS`) y sus monumentos |
| `MOTOS Y BUSES PARA MANEJAR` | Las motos (vehículos 25 y 26) y los buses 27 a 30 (pintura en `SK`) |

## Dónde está cada cosa en `js/mundo4.js`

| Busca | Para cambiar |
|---|---|
| `OBRAS EN CARRETERA` | Cómo se ven las obras y qué tan seguido salen (`PROB_OBRA`, `SIN_OBRAS`) |
| `ICE Y KÖLBI` | Las oficinas del ICE y las tiendas kölbi |
| `CARROS NUEVOS` | SUV, deportivos, vans y camiones; qué tan seguido salen (`vehNuevo`) |
| `ZONA 35` | La construcción de la Carretera de las Minas y el túnel (`TUNEL`) |
| `ZONA 36` | Las Minas de Saratalán, las piedras que caen y las explosiones (`MINAS`) |
| `ZONA 37 · FERRY` | Los muelles (`MUELLE_A`, `MUELLE_B`) y el ferry (`FER`; su viaje está en CUADRO A CUADRO) |
| `ZONA 38` a `ZONA 42` | La isla, la ciudad, la cordillera, las autopistas (`AUTOP`) y las playas |

## Dónde está cada cosa en `js/mundo5.js`

| Busca | Para cambiar |
|---|---|
| `CLIMA` | Color del suelo, neblina, oscuridad y lluvia de cada zona |
| `ZONA 43` | Las montañas nevadas (la nieve que frena está en CUADRO A CUADRO) |
| `MOTONIEVE ULTRA 4X4` | El modelo y el manejo del vehículo 31 |
| `ZONA 44` · `ZONA 45` | Mundo de Bloques y Ciudad de Juguete |
| `ZONA 46` | La pista de karts, las flechas turbo (`KART.turbos`) y el premio de la meta |
| `ZONA 47` | El desierto y las plantas rodadoras |
| `ZONA 48` | La Supertormenta: viento, rayos, tornado, incendios y el premio (`TORM`) |

## Dónde está cada cosa en `js/mundo6.js` (zona 49 · Campo de guerra)

Los números (cuántos tanques, cada cuánto disparan, daño, aviones, premio) están en `js/ajustes.js` → `AJUSTES.campoDeGuerra`.

| Busca | Para cambiar |
|---|---|
| `ESCENARIO` | Sacos de arena, alambre de púas, erizos, búnkeres, carpas, torres, ruinas, árboles y carros quemados, cráteres y letreros |
| `TANQUES` | Cómo se ven los tanques (`hacerTanque`) y a dónde disparan (`elegirBlanco`) |
| `EXPLOSIONES` | Fuego, humo, cráteres, escombros y el daño (`explotar`) |
| `AVIONES` | El avión y sus bombas (`pasarAvion`) |
| `vehNuevo` | Los camiones y jeeps del ejército en el tráfico |
| `FIN` | Hasta dónde llega la zona (el recorrido vuelve a empezar 100 m antes del final) |

## La avalancha (`js/avalancha.js`) y la cámara de atrás

- `AV.dist` (a cuántos metros empieza), `AV.vel` (qué tan rápido avanza) y `AV.max` (nunca se queda más lejos) están al inicio de `js/avalancha.js`.
- La cámara que mira hacia atrás: busca `MIRA` en `js/juego/13-actualizar.js` y `js/juego/18-bucle.js`.

## El apocalipsis (`js/apocalipsis.js`), la comida gigante (`js/tormenta-comida.js`), la Tormenta de Fettuccine (`js/tormenta-fettuccine.js`) y la carretera partida (`js/carretera-partida.js`)

Después de cada caos vienen la Tormenta Morada y la Tormenta de Fettuccine **juntas**
(`APOCALIPSIS.fase == "morada"`). La Morada trae rayos, tornados, bolas de fuego, comida gigante y la
carretera partiéndose; la de Fettuccine trae su propia comida (platos, nidos y tiras), lluvia de fideos y
charcos de salsa. `APOCALIPSIS.tormentas()` dice cuáles están pasando ahora (`["morada", "fettuccine"]`),
y cada archivo se fija ahí. Cuando cae comida, primero se elige de cuál tormenta y después cuál comida.

Con `AJUSTES.apocalipsis.juntas = false` se vuelven a turnar: una vez la Morada sola y la siguiente la de
Fettuccine sola (`APOCALIPSIS.fase == "fettuccine"`, `APOCALIPSIS.turno` cuenta cuál toca).

- En `js/ajustes.js` → `AJUSTES.apocalipsis`: cuántos segundos dura la calma, el caos, cada nivel de la
  Tormenta Morada, cuántos niveles dura (`nivelesMorada`), el premio por sobrevivirla (`premio`) y qué
  tan rápido van los carros (`velCarros`).
- En `js/ajustes.js` → `AJUSTES.apocalipsis`: `juntas` (las dos tormentas juntas o turnándose),
  `fettuccine` (cuántos segundos dura la de Fettuccine cuando va sola) y `premioFettuccine` (juntas, se
  suma al premio de la Morada).
- En `js/ajustes.js` → `AJUSTES.tormentaComida`: cada cuánto cae comida, cuántas a la vez, qué tan
  grandes y el daño (sirve para las dos tormentas).
- En `js/ajustes.js` → `AJUSTES.tormentaFettuccine`: cuántos fideos llueven, cuánto dura un charco de
  salsa, qué tan rápido resbalás y cuánto frenan las tiras.
- Para probar las tormentas desde la consola: `APOCALIPSIS.fase = "caos"; APOCALIPSIS.t = 0.01`
  (empiezan ya), `TORMENTA_COMIDA.soltar(TORMENTA_FETTUCCINE.tira)` (también `.plato` y `.nido`) y
  `TORMENTA_FETTUCCINE.ponerCharco(B.x, B.z - 30, 9)` (un charco 30 m adelante).
- En `js/ajustes.js` → `AJUSTES.carreteraPartida`: cada cuánto se raja, a cuántos metros adelante, qué
  tan largo es el hueco, cuántos segundos de aviso y el daño si te caés.
- Para probar la carretera partida desde la consola del navegador (F12):
  `CARRETERA_PARTIDA.rajar(B.z - 80, 1)` (1 = se hunde la mitad derecha, -1 = la izquierda).
- Las albóndigas del espagueti: busca `ALBÓNDIGAS` en `js/tormenta-comida.js`; cuántas dispara, cada cuánto y el daño están en `AJUSTES.tormentaComida`. Para probar desde la consola: `TORMENTA_COMIDA.soltar(8)` (8 = el espagueti).
- Para cambiar cómo se ve una comida o agregar otra: `COMIDAS` en `js/tormenta-comida.js`. Cada una se
  arma con piezas de 1 metro (`pieza(...)`) y el juego la agranda.
- Desde otro archivo se puede agregar comida con `TORMENTA_COMIDA.agregarComida({...})` (así lo hace
  `js/tormenta-fettuccine.js`). Además de lo de `COMIDAS`, acepta: `tormenta` (en cuál cae: `"morada"`,
  `"fettuccine"`, `"roja"`, `"naranja"` o una lista), `alImpacto(f, fuerza)` (qué pasa cuando cae), `alChocar(f, dt)` (qué pasa si la tocás
  en el piso, en vez del choque normal) y `tira: [ancho, largo]` (para comidas largas y planas).
- `N_TORNADOS`: cuántos tornados cercanos puede haber a la vez.
- En `js/apocalipsis2.js`: `N_HOR` (tornados del horizonte), `N_GENTE` (personas corriendo) y `N_AV` (avalanchas). Si el juego se pone lento en una computadora, bajá esos números.

## La computadora de mi casa y las tormentas de colores (`js/condominio.js`, `js/tormentas-colores.js`)

- Mi casa está en la zona 50 (`js/condominio.js`). Los colores de la casa están en `CASA`, arriba del archivo.
  Si te parás frente a ella (casi quieto) aparece el botón de la computadora.
- Los códigos de la computadora están en `CODIGOS` (`js/tormentas-colores.js`): cada uno tiene el código,
  un emoji, el nombre, qué hace y una función. Para agregar uno, copiá una línea y cambiale la función.
- Las tormentas que prende la computadora se guardan en `APOCALIPSIS.forzadas` (segundos que faltan). Los
  nombres dicen qué comida cae: `"morada"` (la comida gigante), `"fettuccine"`, `"roja"` y `"naranja"`. Una
  comida cae en las tormentas que tenga en `tormenta` (puede ser una lista: `tormenta: ["roja", "morada"]`).
- La Morada de la computadora es la de verdad (`APOCALIPSIS.empezarMorada()`): funciona aunque el
  apocalipsis esté apagado en el menú, y cuando termina no se repite.
- Los números (cuánto dura cada tormenta, el premio de la Ultra, cada cuánto vienen las avalanchas) están en
  `AJUSTES.generador`. Que la comida se quede donde cae: `AJUSTES.tormentaComida.segundosEnElSuelo = 0`.
  Qué tan seguido cae comida encima de un edificio: `AJUSTES.tormentaComida.enEdificios`.
- Para probar desde la consola: `GENERADOR.usar("ULTRA")`, `GENERADOR.avalancha()`,
  `COMPUTADORA.abrir()` o `TORMENTA_COMIDA.soltar(COMIDA_NUEVA.mazorca)`.

## Tormenta de la vida real (`js/tormenta-real.js`)

- Los números están en `AJUSTES.tormentaReal`: `sola: false` hace que solo pase con la computadora (código
  `REAL`); `cadaCuanto` dice cada cuántos segundos de juego viene sola. Para probar: `TORMENTA_REAL.empezar()`.

## Vehículos nuevos (`js/vehiculos-nuevos.js`)

- El manejo de cada uno está en `MANEJO` (copian al Tanque MCR y al trike y cambian algunos números).
  Lo especial del trike amarillo: `fs` (velocidad volando), `sube`, `helice` y `alaFuerte` (ala que no se daña).
- El Trike azul y el amarillo usan el mismo dibujo (`ARMAR_TRIKE` en `js/trike-azul.js`) con otros colores.

## Trucos, Lowrider y Fin del mundo (`js/trucos.js`)

- Los números están en `AJUSTES.trucos` (qué tan alto brinca, cuánta plata da cada truco, qué tan seguido
  brinca el lowrider). Las volteretas y los brincos del lowrider ponen `B.truco = 1` para que caer no dañe.
- El Fin del mundo mantiene prendidas todas las tormentas mientras `FIN_DEL_MUNDO.on` sea `true`.

## Mundos nuevos (`js/mundo7.js`)

- Cada zona empieza con `nuevaZona(número, nombre, clima)`: el clima trae el color del suelo, la neblina y
  qué tan oscuro es. Después se pone el escenario y al final `terminar(...)` lo junta en pocas mallas.
- Para agregar una zona más: subí `NZ` en `js/juego/01-base.js`, agregá la opción en `index.html`
  (`<select id="zs">`) y armala aquí. La última zona solo llega hasta `FIN` (100 m antes del final el
  mundo salta a la vuelta siguiente).

## Tiendas de celulares (`js/tiendas.js`)

- `TIENDAS`: en qué zonas hay tienda, a cuántos metros del inicio de la zona y de qué lado (1 = derecha,
  -1 = izquierda). Si una cae cerca de una rotonda, se corre 300 m solita.
- Cuánta plata dan: `AJUSTES.tiendas.premio` en `js/ajustes.js`.
- Cómo se ven: `hacerTienda` (el local) y `logo` (el dibujo del rótulo).

## Pantallas chicas y botones táctiles (`css/estilos.css`)

- `Botones táctiles`: dónde va cada botón (◀ ▶ 👀 ▲ ■ 🔥 💧) en pantallas normales.
- `Pantallas chicas`: cómo se acomoda todo en celulares de pie (`max-width: 600px`) y acostados
  (`max-height: 500px`). El velocímetro y los botones Menú y 🔧 van juntos en `#der` (en `index.html`),
  así nunca se enciman aunque el panel crezca.
- Para probar: en Chrome, F12 y el botón de celular (📱) arriba a la izquierda.

## Reglas sencillas

- Prueba tu cambio abriendo `index.html` antes de enviarlo.
- No cambies `original.html`: es la versión original del juego.
- Mantén el formato del código. Si usas [Prettier](https://prettier.io/), ya viene configurado (`.prettierrc`).
- Escribe con respeto: este juego lo empezó un niño 🧒.
