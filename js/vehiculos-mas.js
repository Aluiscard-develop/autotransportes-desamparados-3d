// =====================================================================
// MÁS VEHÍCULOS (36 a 40). Se carga después de js/trucos.js (el Lowrider es el 35).
//   36 BUGGY DE ARENA      · liviano, rápido y salta (para el rally y el motocross)
//   37 MOTO DE MOTOCROSS   · muy rápida y dobla fácil (¡caballito con Q y volteretas con T!)
//   38 BUS DE DOS PISOS    · un bus alto de dos pisos (no recoge pasajeros: es para pasear)
//   39 CAMIÓN MILITAR 6x6  · seis llantas, pesado: aplasta los carros
//   40 MONSTER BUS         · un bus con llantas gigantes que pasa por encima de todo
// El manejo de cada uno está en MANEJO (copian a otro vehículo y cambian algunos números).
// =====================================================================
(function () {
  const CROMO = { metalness: 0.8, roughness: 0.3 };

  // ----- 36 · buggy de arena (mira hacia -z) -----
  mkV(36, (g, w) => {
    const NAR = 0xff6f00;
    g.add(
      mm(1.8, 0.35, 3.4, 0x263238, 0, 0.75, 0), // piso
      mm(1.6, 0.4, 1, NAR, 0, 0.95, -1.35), // trompa
      mm(1.2, 0.45, 0.6, 0x37474f, 0, 1.05, 1.2), // motor
      mm(0.6, 0.7, 0.6, 0x111111, 0, 1.25, 0.3), // asiento
      mm(0.4, 0.4, 0.4, NAR, 0, 2.05, 0.15), // casco del piloto
    );
    // jaula de tubos
    [-0.75, 0.75].forEach((x) => {
      g.add(
        mm(0.08, 1.3, 0.08, NAR, x, 1.55, -0.5),
        mm(0.08, 1.3, 0.08, NAR, x, 1.55, 0.9),
        mm(0.08, 0.08, 1.4, NAR, x, 2.2, 0.2),
      );
    });
    g.add(mm(1.58, 0.08, 0.08, NAR, 0, 2.2, -0.5), mm(1.58, 0.08, 0.08, NAR, 0, 2.2, 0.9));
    [-1, 1].forEach((q) =>
      [-1.2, 1.2].forEach((z) => wh(g, 0.55, 0.45, q * 1.05, 0.55, z, 0x1b1b1b, 0xff9800, w)),
    );
  });

  // ----- 37 · moto de motocross -----
  mkV(37, (g, w) => {
    const VERDE = 0x64dd17;
    g.add(
      mm(0.35, 0.45, 1.5, VERDE, 0, 1.05, 0), // tanque y asiento
      mm(0.3, 0.15, 0.8, 0x111111, 0, 1.33, 0.25),
      mm(0.4, 0.15, 0.6, VERDE, 0, 1.2, -0.95), // guardafango de adelante
      mm(0.35, 0.35, 0.5, 0x424242, 0, 0.75, 0.05, CROMO), // motor
      mm(0.06, 0.9, 0.06, 0xb0bec5, 0, 1.0, -0.75, CROMO), // horquilla
      mm(0.9, 0.06, 0.06, 0x212121, 0, 1.5, -0.65), // manubrio
      mm(0.45, 0.7, 0.35, 0x1565c0, 0, 1.7, 0.15), // piloto
      mm(0.38, 0.38, 0.38, VERDE, 0, 2.2, 0.1), // casco
      mm(0.3, 0.1, 0.05, 0x111111, 0, 2.2, -0.1),
    );
    wh(g, 0.48, 0.18, 0, 0.48, -0.95, 0x1b1b1b, 0xb0bec5, w);
    wh(g, 0.48, 0.22, 0, 0.48, 0.85, 0x1b1b1b, 0xb0bec5, w);
  });

  // ----- 38 · bus de dos pisos -----
  mkV(38, (g, w) => {
    const ROJO = 0xc62828,
      VIDRIO = { metalness: 0.5, roughness: 0.15 };
    g.add(
      mm(2.6, 4.2, 10.5, ROJO, 0, 2.55, 0),
      mm(2.64, 0.9, 9.6, 0x1d2733, 0, 1.95, 0.3, VIDRIO), // ventanas de abajo
      mm(2.64, 0.9, 10, 0x1d2733, 0, 3.65, 0, VIDRIO), // ventanas de arriba
      mm(2.4, 1.2, 0.1, 0x1d2733, 0, 1.95, -5.27, VIDRIO),
      mm(2.4, 0.9, 0.1, 0x1d2733, 0, 3.65, -5.27, VIDRIO),
      mm(2.62, 0.2, 10.52, 0xfdd835, 0, 2.85, 0), // franja amarilla entre los pisos
      mm(2.62, 0.15, 10.52, 0xffffff, 0, 4.6, 0), // techo
      mm(2.2, 0.45, 0.1, 0x111111, 0, 4.25, -5.27), // letrero de ruta
    );
    [-1, 1].forEach((q) =>
      [-3.4, 3.3].forEach((z) => wh(g, 0.6, 0.5, q * 1.15, 0.6, z, 0x1b1b1b, 0x9e9e9e, w)),
    );
  });

  // ----- 39 · camión militar 6x6 -----
  mkV(39, (g, w) => {
    const OLIVO = 0x556b2f;
    g.add(
      mm(2.5, 1.8, 2.2, OLIVO, 0, 1.9, -2.6), // cabina
      mm(2.3, 0.8, 0.1, 0x1d2733, 0, 2.3, -3.72, { metalness: 0.5, roughness: 0.2 }),
      mm(2.5, 0.4, 7.4, 0x3e4a25, 0, 1.0, 0.3), // chasis
      mm(2.6, 2.2, 4.8, 0x6b7d3a, 0, 2.3, 1.4), // carpa de atrás
      mm(0.9, 0.9, 0.05, 0xffffff, 0, 2.3, -3.71), // estrella blanca (cuadro)
    );
    [-1, 1].forEach((q) =>
      [-2.6, 0.9, 2.5].forEach((z) => wh(g, 0.65, 0.55, q * 1.25, 0.65, z, 0x1b1b1b, 0x3e4a25, w)),
    );
  });

  // ----- 40 · monster bus -----
  mkV(40, (g, w) => {
    const AMA = 0xffc107;
    g.add(
      mm(2.6, 2.8, 9.5, AMA, 0, 3.9, 0),
      mm(2.64, 1, 8.6, 0x1d2733, 0, 4.4, 0.3, { metalness: 0.5, roughness: 0.2 }),
      mm(2.4, 1.2, 0.1, 0x1d2733, 0, 4.3, -4.77),
      mm(2.62, 0.3, 9.52, 0x111111, 0, 3.0, 0), // franja negra
      mm(2.2, 0.5, 7.5, 0x424242, 0, 2.2, 0, CROMO), // chasis levantado
      mm(0.25, 1.4, 0.25, 0xb0bec5, 0.9, 1.9, -2.8, CROMO), // amortiguadores
      mm(0.25, 1.4, 0.25, 0xb0bec5, -0.9, 1.9, -2.8, CROMO),
      mm(0.25, 1.4, 0.25, 0xb0bec5, 0.9, 1.9, 2.8, CROMO),
      mm(0.25, 1.4, 0.25, 0xb0bec5, -0.9, 1.9, 2.8, CROMO),
    );
    [-1, 1].forEach((q) => [-3, 3].forEach((z) => wh(g, 1.3, 1, q * 1.75, 1.3, z, 0x151515, 0xff5722, w)));
  });

  // ===================== MANEJO =====================
  // vehículo n → PVS[n - 3]. Se copian de: jeep (4), Moto deportiva, bus (0), camión monstruo (13).
  const moto = VN.indexOf("Moto deportiva");
  PVS.push(
    Object.assign({}, PVS[1], { acc: 11, max: 33, off: 30, turn: 1.3, dm: 1.2 }), // buggy
    Object.assign({}, PVS[moto > 3 ? moto - 3 : 1], { acc: 13, max: 38, off: 32, turn: 1.7 }), // moto de motocross
    Object.assign({}, PVS[0], { max: 24 }), // bus de dos pisos
    Object.assign({}, PVS[1], { acc: 5, max: 26, off: 24, crush: 1, dm: 0.5, turn: 0.85 }), // camión militar
    Object.assign({}, PVS[10], { acc: 7, max: 28, crush: 1, dm: 0.4 }), // monster bus
  );
  VN.push("Buggy de arena", "Moto de motocross", "Bus de dos pisos", "Camión militar 6x6", "Monster bus");
  VI.push("🏎", "🏍", "🚌", "🪖", "🚌");
  TUN.push({}, {}, {}, {}, {});
})();
