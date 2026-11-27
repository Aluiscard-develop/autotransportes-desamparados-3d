// =====================================================================
// TRUCOS, LOWRIDER y FIN DEL MUNDO. Se carga después de js/tormenta-real.js (y antes de js/condominio.js).
//   LOWRIDER (35)   · carro bajito morado con aros dorados. Apretá ACELERAR y FRENAR a la vez y los
//                     hidráulicos lo hacen brincar de adelante y de atrás, como los de la vida real
//   CABALLITO       · tecla Q (o 🛞): levanta la rueda de adelante mientras andás (da plata)
//   VOLTERETA       · tecla T (o 🤸): brinca y da una vuelta completa en el aire; volando con el trike
//                     hace un rizo (da plata si caés bien)
//   FIN DEL MUNDO   · tormenta infinita: todas las tormentas juntas sin parar (la Morada, la Roja, la
//                     Naranja, la de Fettuccine y la de la vida real). Se prende con el código FIN en la
//                     computadora de mi casa o en el menú (🌪 Apocalipsis: Fin del mundo). CALMA la apaga.
// =====================================================================
(function () {
  const A = AJUSTES.trucos;

  // ===================== LOWRIDER =====================
  // el cuerpo va en un grupo aparte (g.userData.cuerpo) para que los hidráulicos lo muevan sin las llantas
  mkV(35, (g, w) => {
    const MORADO = 0x7b1fa2,
      DORADO = 0xd4af37,
      CROMO = { metalness: 0.9, roughness: 0.2 },
      PINTURA = { metalness: 0.6, roughness: 0.25 };
    const c = new T.Group();
    c.add(
      mm(2.1, 0.55, 5.4, MORADO, 0, 0.78, 0, PINTURA), // carrocería
      mm(1.8, 0.08, 2.1, MORADO, 0, 1.62, 0.45, PINTURA), // techo
      mm(1.76, 0.5, 2, 0x1a1a2e, 0, 1.33, 0.45, { metalness: 0.5, roughness: 0.1 }), // vidrios oscuros
      mm(2.22, 0.22, 0.22, 0xe0e0e0, 0, 0.62, -2.75, CROMO), // bómper de adelante
      mm(2.22, 0.22, 0.22, 0xe0e0e0, 0, 0.62, 2.75, CROMO), // bómper de atrás
      mm(1.4, 0.32, 0.05, 0xe0e0e0, 0, 0.82, -2.71, CROMO), // parrilla
      mm(0.4, 0.18, 0.05, 0xfff3c0, 0.75, 0.88, -2.72, { emissive: 0xffe08a }), // focos
      mm(0.4, 0.18, 0.05, 0xfff3c0, -0.75, 0.88, -2.72, { emissive: 0xffe08a }),
      mm(0.5, 0.15, 0.05, 0xff1744, 0.7, 0.85, 2.72, { emissive: 0x880000 }), // luces de atrás
      mm(0.5, 0.15, 0.05, 0xff1744, -0.7, 0.85, 2.72, { emissive: 0x880000 }),
    );
    [-1, 1].forEach((q) => {
      c.add(mm(0.02, 0.06, 5, DORADO, q * 1.06, 0.92, 0, { emissive: 0x4a3a00, metalness: 0.8 })); // raya dorada
      c.add(mm(0.04, 0.08, 1.6, 0xe0e0e0, q * 1.07, 0.6, 0, CROMO)); // moldura cromada
    });
    fusionar(c);
    g.add(c);
    g.userData.cuerpo = c;
    // llantas bajitas con aros dorados
    [-1, 1].forEach((x) =>
      [-1.7, 1.7].forEach((z) => wh(g, 0.36, 0.28, x * 0.98, 0.36, z, 0x151515, DORADO, w)),
    );
  });
  PVS.push(Object.assign({}, PVS[16], { lowrider: 1 })); // maneja como el Convertible retro (19)
  VN.push("Lowrider");
  VI.push("🚗");
  TUN.push({});

  // ===================== FIN DEL MUNDO =====================
  const GEN = window.GENERADOR,
    AP = window.APOCALIPSIS,
    REAL = window.TORMENTA_REAL;
  const F = { on: false, desdeMenu: false };
  window.FIN_DEL_MUNDO = F;
  const empezarFin = () => {
    F.on = true;
    if (state == "play")
      msg(
        "🌍☢ ¡FIN DEL MUNDO! Todas las tormentas juntas y no se acaban nunca · aguantá lo más que podás",
        6000,
      );
  };
  if (GEN) {
    GEN.CODIGOS.splice(5, 0, [
      "FIN",
      "🌍",
      "FIN DEL MUNDO (infinita)",
      "¡Todas las tormentas juntas y no paran nunca! (CALMA la apaga)",
      empezarFin,
    ]);
    const calma = GEN.CODIGOS.find((c) => c[0] == "CALMA"),
      apagar = calma[4];
    calma[4] = () => {
      F.on = false;
      apagar();
    };
  }
  const cartel = document.createElement("div");
  cartel.id = "finmundo";
  cartel.textContent = "🌍 FIN DEL MUNDO · ∞";
  document.body.appendChild(cartel);
  const selApo = document.getElementById("apo");
  let tiempoFin = 0;

  // ===================== CUADRO A CUADRO =====================
  const TR = {
    cabA: 0,
    cabT: 0,
    ang: 0,
    girando: false,
    enAire: false,
    tPrev: 0,
    hidT: 0,
    lado: 1,
    salto: 0,
    saltos: 0,
  };
  let zAnt = null;
  addEventListener("keydown", (e) => {
    if ((e.code == "KeyT" || e.key == "t" || e.key == "T") && !e.repeat) TR.pedido = true;
  });
  document
    .querySelectorAll('[data-k="TT"]')
    .forEach((b) => b.addEventListener("pointerdown", () => (TR.pedido = true)));
  const tickAntes = window.mundoTick;
  window.mundoTick = function (dt) {
    tickAntes(dt);
    const reinicio = zAnt != null && Math.abs(B.z - zAnt) > 30 && state == "play";
    zAnt = B.z;
    const juega = state == "play" && !MONT.on;

    // ----- fin del mundo -----
    if (reinicio) {
      F.on = false;
      tiempoFin = 0;
    }
    if (juega && selApo && selApo.value == "2" && !F.on) empezarFin();
    if (F.on && juega && GEN && AP) {
      tiempoFin += dt;
      for (const k of ["roja", "naranja", "morada", "fettuccine"])
        AP.forzadas[k] = Math.max(AP.forzadas[k] || 0, 30);
      GEN.tornado = Math.max(GEN.tornado, 30);
      GEN.jugo = Math.max(GEN.jugo, 30);
      GEN.totopos = Math.max(GEN.totopos, 30);
      if (REAL) REAL.t = Math.max(REAL.t, 30);
      if (AP.fase == "calma") AP.empezarMorada();
    }
    cartel.style.display = F.on && state == "play" ? "block" : "none";
    if (F.on)
      cartel.textContent = `🌍 FIN DEL MUNDO · ∞ · ${Math.floor(tiempoFin / 60)}:${String(Math.floor(tiempoFin % 60)).padStart(2, "0")}`;

    if (!cur || state != "play") return;
    if (!TR.avisado && juega && (TR.reloj = (TR.reloj || 0) + dt) > 4) {
      TR.avisado = true;
      msg("🛞 Q = caballito · 🤸 T = voltereta", 3500);
    }
    const enPiso = !B.fl && !B.bal && B.y < 0.05;
    const G = keys.ArrowUp || keys.KeyW || keys.TG,
      Br = keys.ArrowDown || keys.KeyS || keys.TB;

    // ----- caballito: levantar la rueda de adelante -----
    const quiere = (keys.KeyQ || keys.TQ) && enPiso; // funciona con todos los vehículos, aunque vayas despacio
    TR.cabA += ((quiere ? A.anguloCaballito : 0) - TR.cabA) * Math.min(1, dt * 6);
    if (quiere) TR.cabT += dt;
    else if (TR.cabT > 0) {
      if (TR.cabT > 1) {
        const p = Math.round(TR.cabT * A.plataCaballito);
        cash += p;
        msg(`🛞 ¡Caballito de ${TR.cabT.toFixed(1)} segundos! +₡${p.toLocaleString("es-CR")}`, 1800);
      }
      TR.cabT = 0;
    }
    if (TR.cabA > 0.01) {
      cur.rotation.x += TR.cabA;
      cur.position.y += Math.sin(TR.cabA) * PV.hl * 0.9; // las llantas de atrás se quedan en el piso
    }

    // ----- voltereta -----
    // TR.pedido: se anota al apretar T (o 🤸) aunque la soltés antes del siguiente cuadro (PCs lentas)
    const boton = keys.KeyT || keys.TT,
      pide = TR.pedido || (boton && !TR.tPrev);
    TR.pedido = false;
    if (juega && pide && !TR.girando) {
      if (enPiso || B.ron) {
        B.vy = A.salto;
        B.bal = 1;
        B.truco = 1; // al caer no se daña (js/juego/13-actualizar.js)
        TR.girando = true;
        TR.enAire = false;
        TR.ang = 0;
        TR.dur = (2 * A.salto) / 20 - 0.05;
      } else if (B.bal) {
        // ya vas en el aire (un salto del motocross o una rampa): la vuelta dura lo que falta para caer
        B.truco = 1;
        TR.girando = true;
        TR.enAire = false;
        TR.ang = 0;
        TR.dur = Math.max(0.45, (B.vy + Math.sqrt(Math.max(0, B.vy * B.vy + 40 * B.y))) / 20 - 0.05);
      } else if (B.fl) {
        TR.girando = true;
        TR.enAire = true; // rizo con el trike
        TR.ang = 0;
      } else msg("🤸 Esperá a caer al piso para la siguiente voltereta", 1200);
    }
    TR.tPrev = boton;
    if (TR.girando) {
      const vuelta = Math.PI * 2;
      TR.ang = Math.min(vuelta, TR.ang + (dt * vuelta) / (TR.enAire ? 1.6 : TR.dur));
      cur.rotation.x = TR.ang;
      cur.position.y += Math.sin(TR.ang / 2) * 1.2;
      if (TR.enAire && TR.ang >= vuelta) {
        TR.girando = false;
        cash += A.plataRizo;
        msg(`🔄 ¡Rizo en el aire! +₡${A.plataRizo.toLocaleString("es-CR")}`, 1800);
      }
      if (!TR.enAire && !B.bal) {
        // cayó
        TR.girando = false;
        B.truco = 0;
        if (TR.ang > vuelta * 0.85) {
          cash += A.plataVoltereta;
          msg(`🤸 ¡VOLTERETA PERFECTA! +₡${A.plataVoltereta.toLocaleString("es-CR")}`, 2000);
        } else msg("🤸 ¡Casi! Agarrá más velocidad para dar la vuelta completa", 1800);
      }
    }
    if (B.truco && !B.bal && !TR.girando) B.truco = 0;

    // ----- lowrider: hidráulicos -----
    const cuerpo = cur.userData.cuerpo;
    if (PV.lowrider && cuerpo) {
      if (juega && G && Br) {
        TR.hidT -= dt;
        if (TR.hidT <= 0) {
          TR.hidT = A.hidraulicos;
          TR.lado = -TR.lado;
          TR.salto = 1;
          TR.saltos++;
          if (TR.saltos == 1) msg("🎶 ¡Hidráulicos! El lowrider está brincando", 2000);
          // cada 4 brincos, uno grande que levanta todo el carro
          if (TR.saltos % 4 == 0 && enPiso) {
            B.vy = A.saltoLowrider;
            B.bal = 1;
            B.truco = 1;
            cash += A.plataLowrider;
            shake = Math.max(shake, 0.3);
          }
        }
      } else TR.saltos = 0;
      TR.salto = Math.max(0, TR.salto - dt * 2.6);
      const s = Math.sin(TR.salto * Math.PI);
      cuerpo.rotation.x = TR.lado * s * 0.35; // brinca de adelante y de atrás
      cuerpo.position.y = s * 0.7;
    }
  };
})();
